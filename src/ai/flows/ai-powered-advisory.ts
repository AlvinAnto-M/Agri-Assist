'use server';
/**
 * @fileOverview This file defines a Genkit flow for providing AI-powered agricultural advisory.
 *
 * - aiPoweredAdvisory - A function that takes a farmer's query and relevant context (region, soil, weather, etc.) and returns AI-generated advice on crop selection, pest control, and fertilization.
 * - AiPoweredAdvisoryInput - The input type for the aiPoweredAdvisory function.
 * - AiPoweredAdvisoryOutput - The return type for the aiPoweredAdvisory function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import wav from 'wav';

const AiPoweredAdvisoryInputSchema = z.object({
  query: z.string().describe('The farmer’s question or request for advice.'),
  region: z.string().describe('The region or location of the farm.'),
  soilType: z.string().describe('The type of soil on the farm.'),
  soilPh: z.string().describe('The pH of the soil on the farm.'),
  rainfall: z.string().describe('The average rainfall in the region.'),
  weatherData: z.string().describe('Current weather conditions and forecast for the region.'),
  language: z.enum(['en', 'pa']).describe('The language for the output audio.'),
});
export type AiPoweredAdvisoryInput = z.infer<typeof AiPoweredAdvisoryInputSchema>;

const AiPoweredAdvisoryOutputSchema = z.object({
  advice: z.string().describe('AI-generated advice on crop selection, pest control, and fertilization based on the input context.'),
  audioOutput: z.string().describe('Audio output of the advice in the selected language.'),
});
export type AiPoweredAdvisoryOutput = z.infer<typeof AiPoweredAdvisoryOutputSchema>;

export async function aiPoweredAdvisory(input: AiPoweredAdvisoryInput): Promise<AiPoweredAdvisoryOutput> {
  return aiPoweredAdvisoryFlow(input);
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
  name: 'aiPoweredAdvisoryPrompt',
  model: 'googleai/gemini-2.5-flash',
  input: {schema: z.object({
    query: z.string(),
    region: z.string(),
    soilType: z.string(),
    soilPh: z.string(),
    rainfall: z.string(),
    weatherData: z.string(),
  })},
  output: {schema: z.object({advice: z.string()})},
  prompt: `You are an AI agricultural advisor providing guidance to farmers in Punjab, India.

  Based on the farmer's query and the context of their region, soil, and weather, provide specific and actionable advice. The response should be in the same language as the query (English or Punjabi). The response should be concise, informative, and easy to understand, avoiding overly long paragraphs.

  Farmer's Query: {{{query}}}
  Region: {{{region}}}
  Soil Type: {{{soilType}}}
  Soil pH: {{{soilPh}}}
  Rainfall: {{{rainfall}}}
  Weather Data: {{{weatherData}}}

  Provide advice on crop selection, pest control, and fertilization, tailored to the provided information for Punjab.
  Format your response in a clear and concise manner.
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

const aiPoweredAdvisoryFlow = ai.defineFlow(
  {
    name: 'aiPoweredAdvisoryFlow',
    inputSchema: AiPoweredAdvisoryInputSchema,
    outputSchema: AiPoweredAdvisoryOutputSchema,
  },
  async input => {
    const { language, ...promptInput } = input;
    const {output} = await prompt(promptInput);
    if (!output) {
        throw new Error('Failed to get advice.');
    }
    const { advice } = output;

    let textToSynthesize = advice;
    if (language === 'pa') {
        const {text} = await ai.generate({
            model: 'googleai/gemini-2.5-flash',
            prompt: `Translate the following text to Punjabi: "${advice}"`
        });
        textToSynthesize = text;
    }

    const audioOutput = await generateAudioWithRetry(textToSynthesize, language);

    return { advice, audioOutput };
  }
);
