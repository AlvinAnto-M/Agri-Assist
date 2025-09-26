'use server';
/**
 * @fileOverview Detects crop diseases and soil issues from an image.
 *
 * - detectDisease - A function that handles the image-based disease-detection process.
 * - DetectDiseaseInput - The input type for the detectDisease function.
 * - DetectDiseaseOutput - The return type for the detectDisease function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import wav from 'wav';

const DetectDiseaseInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of the crop, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  language: z.enum(['en', 'pa']).describe('The language for the output audio.'),
});
export type DetectDiseaseInput = z.infer<typeof DetectDiseaseInputSchema>;

const DetectDiseaseOutputSchema = z.object({
  diseaseDiagnosis: z.string().describe('The diagnosis of potential diseases.'),
  pesticideRecommendation: z.string().describe('The recommended pesticide to treat the disease.'),
  soilRecommendations: z.string().describe('Recommendations for soil health.'),
  recoveryImage: z.string().describe('An image of the plant after disease recovery.'),
  audioOutput: z.string().describe('Audio output of the diagnosis and recommendations in the selected language.'),
});
export type DetectDiseaseOutput = z.infer<typeof DetectDiseaseOutputSchema>;

export async function detectDisease(input: DetectDiseaseInput): Promise<DetectDiseaseOutput> {
  return detectDiseaseFlow(input);
}

const diagnosisPrompt = ai.definePrompt({
    name: 'diagnosisPrompt',
    model: 'googleai/gemini-2.5-flash',
    input: {schema: z.object({photoDataUri: z.string()})},
    output: {
      schema: z.object({
        diseaseDiagnosis: z.string().describe('A clear, precise diagnosis of any potential diseases or pests. If the plant is healthy, state that clearly.'),
        pesticideRecommendation: z.string().describe('Specific pesticide recommendations to treat the identified disease or pest, suitable for use in Punjab, India. Mention chemical composition and dosage if possible. If healthy, state no pesticide is needed.'),
        soilRecommendations: z.string().describe('Actionable recommendations for improving soil health based on visual cues in the image. If no soil is visible or it looks healthy, state that.'),
      }),
    },
    prompt: `You are an expert in crop diseases and soil health, specializing in agriculture in Punjab, India.

Analyze the provided user's image of a plant.
*   **Diagnose Disease/Pest:** Identify any potential diseases or pests with precision.
*   **Recommend Pesticide:** If a disease or pest is found, suggest a specific and effective pesticide.
*   **Soil Recommendations:** Provide actionable recommendations for improving soil health.

Return this analysis as a JSON object.

Image for analysis: {{media url=photoDataUri}}`,
});

const recoveryPrompt = ai.definePrompt({
    name: 'recoveryPrompt',
    model: 'googleai/gemini-2.5-flash-image-preview',
    input: {schema: z.object({photoDataUri: z.string()})},
    prompt: `You are an expert photo editor. You will generate a new, photorealistic 'healthy' version of this exact plant.
*   **Maintain Identity & Composition:** The generated image must be of the *same plant species* and preserve the *original camera angle, framing, lighting, and background*. Do not change the position of leaves or stems.
*   **'Heal' the Plant:** 'Heal' all visible disease symptoms (lesions, spots, wilting, discoloration) to make it look vibrant, green, and healthy.
*   The final image must look like a photo of the *exact same plant* at the *exact same moment*, but if it were perfectly healthy.

Image for healing: {{media url=photoDataUri}}`,
    config: {
        responseModalities: ['IMAGE'],
    }
});


async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    let bufs = [] as any[];
    writer.on('error', reject);
    writer.on('data', function (d) {
      bufs.push(d);
    });
    writer.on('end', function () {
      resolve(Buffer.concat(bufs).toString('base64'));
    });

    writer.write(pcmData);
    writer.end();
  });
}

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

const detectDiseaseFlow = ai.defineFlow(
  {
    name: 'detectDiseaseFlow',
    inputSchema: DetectDiseaseInputSchema,
    outputSchema: DetectDiseaseOutputSchema,
  },
  async ({ photoDataUri, language }) => {
    
    // Step 1: Get text diagnosis first, as it's more critical.
    const { output } = await diagnosisPrompt({ photoDataUri });
    if (!output) {
      throw new Error('Failed to get text diagnosis.');
    }
    const { diseaseDiagnosis, pesticideRecommendation, soilRecommendations } = output;

    // Step 2: Attempt to generate recovery image, but don't fail the whole flow if it errors.
    let recoveryImage = '';
    try {
        const { media } = await recoveryPrompt({ photoDataUri });
        recoveryImage = media?.url || '';
    } catch (error) {
        console.error("Recovery image generation failed, proceeding without it.", error);
        // This is not a fatal error, so we just log it and continue.
    }

    // Step 3: Generate audio output
    const textToSynthesize = `Disease Diagnosis: ${diseaseDiagnosis}. Pesticide Recommendation: ${pesticideRecommendation}. Soil Recommendations: ${soilRecommendations}.`;
    let textForAudio = textToSynthesize;

    if (language === 'pa') {
      try {
        const { text: translatedDiagnosis } = await ai.generate({ model: 'googleai/gemini-2.5-flash', prompt: `Translate to Punjabi: "${diseaseDiagnosis}"` });
        const { text: translatedPesticide } = await ai.generate({ model: 'googleai/gemini-2.5-flash', prompt: `Translate to Punjabi: "${pesticideRecommendation}"` });
        const { text: translatedSoil } = await ai.generate({ model: 'googleai/gemini-2.5-flash', prompt: `Translate to Punjabi: "${soilRecommendations}"` });
        textForAudio = `ਬਿਮਾਰੀ ਦਾ ਨਿਦਾਨ: ${translatedDiagnosis}. ਕੀਟਨਾਸ਼ਕ ਦੀ ਸਿਫਾਰਸ਼: ${translatedPesticide}. ਮਿੱਟੀ ਲਈ ਸਿਫਾਰਸ਼ਾਂ: ${translatedSoil}.`;
      } catch (error) {
        console.error("Translation failed, using original text for audio.", error);
      }
    }

    const audioOutput = await generateAudioWithRetry(textForAudio, language);

    return {
      diseaseDiagnosis,
      pesticideRecommendation,
      soilRecommendations,
      recoveryImage,
      audioOutput,
    };
  }
);
