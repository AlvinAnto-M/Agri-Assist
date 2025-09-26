'use server';
/**
 * @fileOverview Provides soil health recommendations based on uploaded images.
 *
 * - getSoilHealthRecommendations - A function that processes image analysis and provides soil health recommendations.
 * - SoilHealthRecommendationsInput - The input type for the getSoilHealthRecommendations function.
 * - SoilHealthRecommendationsOutput - The return type for the getSoilHealthRecommendations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import wav from 'wav';

const SoilHealthRecommendationsInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of the soil, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  analysisResults: z
    .string()
    .describe('The analysis results of the soil image, providing details on nutrient levels, pH, and other relevant factors.'),
  language: z.enum(['en', 'pa']).describe('The language for the output audio.'),
});
export type SoilHealthRecommendationsInput = z.infer<typeof SoilHealthRecommendationsInputSchema>;

const SoilHealthRecommendationsOutputSchema = z.object({
  recommendations: z
    .string()
    .describe('Specific recommendations for improving soil health based on the analysis results.'),
  audioOutput: z.string().describe('Audio output of the recommendations in the selected language.'),
});
export type SoilHealthRecommendationsOutput = z.infer<typeof SoilHealthRecommendationsOutputSchema>;

export async function getSoilHealthRecommendations(
  input: SoilHealthRecommendationsInput
): Promise<SoilHealthRecommendationsOutput> {
  return soilHealthRecommendationsFlow(input);
}

const toWav = async (
    pcmData: Buffer,
    channels = 1,
    rate = 24000,
    sampleWidth = 2
  ): Promise<string> => {
    return new Promise((resolve, reject) => {
      const writer = new wav.Writer({
        channels,
        sampleRate: rate,
        bitDepth: sampleWidth * 8,
      });
  
      let bufs: any[] = [];
      writer.on('error', reject);
      writer.on('data', (d) => bufs.push(d));
      writer.on('end', () => resolve(Buffer.concat(bufs).toString('base64')));
  
      writer.write(pcmData);
      writer.end();
    });
  }

const prompt = ai.definePrompt({
  name: 'soilHealthRecommendationsPrompt',
  model: 'googleai/gemini-2.5-flash',
  input: {schema: z.object({
    photoDataUri: z.string(),
    analysisResults: z.string(),
  })},
  output: {schema: z.object({ recommendations: z.string() })},
  prompt: `You are an expert in soil health and agriculture. Based on the provided soil image analysis results, provide clear, concise, and actionable recommendations to improve soil health. The response should be easy to understand.

Analysis Results: {{{analysisResults}}}
Soil Image: {{media url=photoDataUri}}

Recommendations:`,
});

const generateAudioWithRetry = async (text: string, language: 'en' | 'pa', retries = 3, delay = 1000): Promise<string> => {
    for (let i = 0; i < retries; i++) {
        try {
            const { media: audioMedia } = await ai.generate({
                model: 'googleai/gemini-2.5-flash-preview-tts',
                config: {
                    responseModalities: ['AUDIO'],
                    speechConfig: {
                        voiceConfig: {
                            prebuiltVoiceConfig: { voiceName: language === 'pa' ? 'Algenib' : 'Achernar' },
                        },
                    },
                },
                prompt: text,
            });

            if (audioMedia?.url) {
                const audioBuffer = Buffer.from(
                    audioMedia.url.substring(audioMedia.url.indexOf(',') + 1),
                    'base64'
                );
                const audioBase64 = await toWav(audioBuffer);
                return 'data:audio/wav;base64,' + audioBase64;
            }
        } catch (error) {
            console.error(`Audio generation failed (attempt ${i + 1}/${retries}):`, error);
            if (i === retries - 1) {
                console.error('All retries for audio generation failed.');
                return ''; // Return empty string on final failure
            }
            await new Promise(res => setTimeout(res, delay));
        }
    }
    return ''; // Should not be reached, but for safety
}

const soilHealthRecommendationsFlow = ai.defineFlow(
  {
    name: 'soilHealthRecommendationsFlow',
    inputSchema: SoilHealthRecommendationsInputSchema,
    outputSchema: SoilHealthRecommendationsOutputSchema,
  },
  async input => {
    const { photoDataUri, analysisResults, language } = input;
    const {output} = await prompt({ photoDataUri, analysisResults });
    if (!output) {
        throw new Error('Failed to get recommendations.');
    }

    const { recommendations } = output;

    let textToSynthesize = recommendations;
    if (language === 'pa') {
        const {text} = await ai.generate({
            model: 'googleai/gemini-2.5-flash',
            prompt: `Translate the following text to Punjabi: "${recommendations}"`
        });
        textToSynthesize = text;
    }

    const audioOutput = await generateAudioWithRetry(textToSynthesize, language);
    
    return { recommendations, audioOutput };
  }
);
