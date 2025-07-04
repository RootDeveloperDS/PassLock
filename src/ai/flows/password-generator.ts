'use server';

/**
 * @fileOverview Generates a strong, random password of a specified length.
 *
 * - generateStrongPassword - A function that generates the password.
 * - GenerateStrongPasswordInput - The input type for the generateStrongPassword function.
 * - GenerateStrongPasswordOutput - The return type for the generateStrongPassword function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateStrongPasswordInputSchema = z.object({
  length: z
    .number()
    .min(8)
    .max(128)
    .describe('The desired length of the password (between 8 and 128 characters).'),
});
export type GenerateStrongPasswordInput = z.infer<typeof GenerateStrongPasswordInputSchema>;

const GenerateStrongPasswordOutputSchema = z.object({
  password: z
    .string()
    .describe('A strong, randomly generated password.'),
});
export type GenerateStrongPasswordOutput = z.infer<typeof GenerateStrongPasswordOutputSchema>;

export async function generateStrongPassword(input: GenerateStrongPasswordInput): Promise<GenerateStrongPasswordOutput> {
  return generateStrongPasswordFlow(input);
}

const generatePasswordPrompt = ai.definePrompt({
  name: 'generatePasswordPrompt',
  input: {schema: GenerateStrongPasswordInputSchema},
  output: {schema: GenerateStrongPasswordOutputSchema},
  prompt: `You are a password generator. Generate a strong, random password of length {{{length}}}. The password should contain a mix of upper- and lower-case letters, numbers, and symbols. Do not include any spaces in the password. Return only the password.`, 
});

const generateStrongPasswordFlow = ai.defineFlow(
  {
    name: 'generateStrongPasswordFlow',
    inputSchema: GenerateStrongPasswordInputSchema,
    outputSchema: GenerateStrongPasswordOutputSchema,
  },
  async input => {
    const {output} = await generatePasswordPrompt(input);
    return output!;
  }
);
