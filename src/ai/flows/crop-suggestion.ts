'use server';
/**
 * @fileOverview This file defines a Genkit flow for providing crop suggestions.
 *
 * - getCropSuggestion - A function that takes farm details and returns crop suggestions.
 * - CropSuggestionInput - The input type for the getCropSuggestion function.
 * - CropSuggestionOutput - The return type for the getCropSuggestion function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import wav from 'wav';

const CropSuggestionInputSchema = z.object({
  region: z.string().describe('The region or location of the farm.'),
  soilType: z.string().describe('The type of soil on the farm.'),
  soilPh: z.string().describe('The pH of the soil on the farm.'),
  rainfall: z.string().describe('The average rainfall in the region.'),
  weatherData: z.string().describe('Current weather conditions and forecast for the region.'),
  language: z.enum(['en', 'pa']).describe('The language for the output audio.'),
});
export type CropSuggestionInput = z.infer<typeof CropSuggestionInputSchema>;

const CropSuggestionOutputSchema = z.object({
  suggestion: z.string().describe('AI-generated crop suggestions based on the input context.'),
  audioOutput: z.string().describe('Audio output of the suggestion in the selected language.'),
});
export type CropSuggestionOutput = z.infer<typeof CropSuggestionOutputSchema>;

export async function getCropSuggestion(input: CropSuggestionInput): Promise<CropSuggestionOutput> {
  return cropSuggestionFlow(input);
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
  name: 'cropSuggestionPrompt',
  model: 'googleai/gemini-2.5-flash',
  input: {schema: z.object({
      region: z.string(),
      soilType: z.string(),
      soilPh: z.string(),
      rainfall: z.string(),
      weatherData: z.string(),
  })},
  output: {schema: z.object({suggestion: z.string()})},
  prompt: `You are an expert agronomist for Punjab. Based on the user's conditions:
- Region: {{{region}}}
- Soil Type: {{{soilType}}}
- Soil pH: {{{soilPh}}}
- Avg. Rainfall: {{{rainfall}}}
- Weather: {{{weatherData}}}

Generate 3 crop recommendations. You MUST follow this exact format:

**## 1. Primary Suggestion: [Crop Name]**
* **Why it's Suitable:** [Brief 1-2 sentence explanation linking to the user's inputs]
* **Key Considerations:** [1-2 bullet points on water needs, season, or benefits]

**## 2. Alternative 1: [Crop Name]**
* **Why it's Suitable:** [Brief 1-2 sentence explanation]
* **Key Considerations:** [1-2 bullet points]

**## 3. Alternative 2: [Crop Name]**
* **Why it's Suitable:** [Brief 1-2 sentence explanation]
* **Key Considerations:** [1-2 bullet points]
  `,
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

const cropSuggestionFlow = ai.defineFlow(
  {
    name: 'cropSuggestionFlow',
    inputSchema: CropSuggestionInputSchema,
    outputSchema: CropSuggestionOutputSchema,
  },
  async input => {
    const { language, ...promptInput } = input;
    const {output} = await prompt(promptInput);
    if (!output) {
        throw new Error('Failed to get suggestion.');
    }
    const { suggestion } = output;

    let textToSynthesize = suggestion;
    if (language === 'pa') {
        const {text} = await ai.generate({
            model: 'googleai/gemini-2.5-flash',
            prompt: `Translate the following text to Punjabi: "${suggestion}"`
        });
        textToSynthesize = text;
    }

    const audioOutput = await generateAudioWithRetry(textToSynthesize, language);

    return { suggestion, audioOutput };
  }
);
