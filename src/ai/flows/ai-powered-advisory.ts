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

const AiPoweredAdvisoryInputSchema = z.object({
  query: z.string().describe('The farmer’s question or request for advice.'),
  region: z.string().describe('The region or location of the farm.'),
  soilType: z.string().describe('The type of soil on the farm.'),
  soilPh: z.string().describe('The pH of the soil on the farm.'),
  rainfall: z.string().describe('The average rainfall in the region.'),
  weatherData: z.string().describe('Current weather conditions and forecast for the region.'),
});
export type AiPoweredAdvisoryInput = z.infer<typeof AiPoweredAdvisoryInputSchema>;

const AiPoweredAdvisoryOutputSchema = z.object({
  advice: z.string().describe('AI-generated advice on crop selection, pest control, and fertilization based on the input context.'),
});
export type AiPoweredAdvisoryOutput = z.infer<typeof AiPoweredAdvisoryOutputSchema>;

export async function aiPoweredAdvisory(input: AiPoweredAdvisoryInput): Promise<AiPoweredAdvisoryOutput> {
  return aiPoweredAdvisoryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiPoweredAdvisoryPrompt',
  input: {schema: AiPoweredAdvisoryInputSchema},
  output: {schema: AiPoweredAdvisoryOutputSchema},
  prompt: `You are an AI agricultural advisor providing guidance to farmers in Punjab, India.

  Based on the farmer's query and the context of their region, soil, and weather, provide specific and actionable advice. The response should be in the same language as the query (English or Punjabi).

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

const aiPoweredAdvisoryFlow = ai.defineFlow(
  {
    name: 'aiPoweredAdvisoryFlow',
    inputSchema: AiPoweredAdvisoryInputSchema,
    outputSchema: AiPoweredAdvisoryOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
