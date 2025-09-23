'use server';
/**
 * @fileOverview Detects crop diseases and soil issues from an image.
 *
 * - detectDisease - A function that handles the image-based disease detection process.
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

const prompt = ai.definePrompt({
  name: 'detectDiseasePrompt',
  model: 'googleai/gemini-2.5-flash',
  input: {schema: z.object({ photoDataUri: z.string() })},
  output: {schema: z.object({
    isDiseased: z.boolean().describe("Whether the plant shows signs of disease or pests."),
    plantType: z.string().describe("The type of plant identified (e.g., 'Tomato', 'Wheat')."),
    diseaseName: z.string().describe("The specific name of the disease or pest, or 'Healthy' if not diseased."),
    diseaseDiagnosis: z.string().describe('A clear, precise diagnosis of potential diseases or pests.'),
    pesticideRecommendation: z.string().describe('Specific pesticide recommendations to treat the identified disease or pest, suitable for use in Punjab, India. Mention chemical composition and dosage if possible.'),
    soilRecommendations: z.string().describe('Actionable recommendations for improving soil health based on the image.'),
  })},
  prompt: `You are an expert in crop diseases, pests, and soil health, specializing in agriculture in Punjab, India.

  Analyze the provided image of the crop.
  1.  **Identify Plant**: Determine the type of plant.
  2.  **Diagnose Disease/Pest**: Identify any potential diseases or pests with precision. If healthy, state that clearly.
  3.  **Recommend Pesticide**: If a disease or pest is found, suggest a specific and effective pesticide.
  4.  **Soil Recommendations**: Provide actionable recommendations for improving soil health.

  Return the analysis as a JSON object with the required fields.

  Image: {{media url=photoDataUri}}`,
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
  async input => {
    const { photoDataUri, language } = input;
    
    // Step 1: Get text diagnosis and recommendations
    const { output: textOutput } = await prompt({ photoDataUri });
    if (!textOutput) {
      throw new Error('Failed to get text diagnosis.');
    }
    const { diseaseDiagnosis, pesticideRecommendation, soilRecommendations } = textOutput;

    // Step 2: Generate recovery image
    let recoveryImage = '';
    try {
        const recoveryPrompt = `Analyze the provided user's image of a diseased plant. Your task is to generate a new, photorealistic 'healthy' version of this exact plant to display as a "Healthy Plant" example.

**Critical Instructions:**

1.  **Maintain Identity & Species:** The generated image must be of the *same plant species* (e.g., if the input is a potato, the output is a healthy potato) with the *same leaf shape* and *plant structure*.
2.  **Maintain Composition & Scene:** You MUST preserve the *original camera angle, framing, lighting, and background* from the user's image. Do not change the position of the leaves or stems.
3.  **'Heal' the Plant:** 'Heal' all visible disease symptoms.
    *   Replace all lesions, brown/black spots, and water-soaked areas.
    *   Remove any wilting, making the leaves look turgid and firm.
    *   Correct any discoloration or yellowing (chlorosis).
4.  **Result:** The final image must be vibrant and green, looking like a photo of the *exact same plant*, taken at the *exact same moment*, but if it had been perfectly healthy.`;
        const { media: recoveryMedia } = await ai.generate({
            model: 'googleai/gemini-2.5-flash-image-preview',
            prompt: [
              { media: { url: photoDataUri } },
              { text: recoveryPrompt },
            ],
            config: {
              responseModalities: ['TEXT', 'IMAGE'],
            },
          });
        recoveryImage = recoveryMedia?.url || '';
        if (!recoveryImage) {
            console.error("Failed to generate recovery image.");
        }
    } catch (error) {
        console.error("Image generation failed, proceeding without recovery image.", error);
    }
    
    // Step 3: Generate audio output
    const textToSynthesize = `Disease Diagnosis: ${diseaseDiagnosis}. Pesticide Recommendation: ${pesticideRecommendation}. Soil Recommendations: ${soilRecommendations}.`;
    let translatedText = textToSynthesize;

    if (language === 'pa') {
      try {
        const {text} = await ai.generate({
          model: 'googleai/gemini-2.5-flash',
          prompt: `Translate the following text to Punjabi: "${textToSynthesize}"`
        });
        translatedText = text;
      } catch (error) {
        console.error("Translation failed, using original text for audio.", error);
        translatedText = textToSynthesize; // Fallback to English
      }
    }

    const audioOutput = await generateAudioWithRetry(translatedText, language);

    return {
      diseaseDiagnosis,
      pesticideRecommendation,
      soilRecommendations,
      recoveryImage,
      audioOutput,
    };
  }
);
