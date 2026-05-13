'use server';
/**
 * @fileOverview A Genkit flow for generating a weekly performance summary for a Blinkit seller.
 *
 * - generatePerformanceSummary - A function that handles the generation of the performance summary.
 * - PerformanceSummaryInput - The input type for the generatePerformanceSummary function.
 * - PerformanceSummaryOutput - The return type for the generatePerformanceSummary function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PerformanceSummaryInputSchema = z.object({
  startDate: z
    .string()
    .datetime()
    .describe('The start date of the reporting period (ISO 8601 format).'),
  endDate: z
    .string()
    .datetime()
    .describe('The end date of the reporting period (ISO 8601 format).'),
  salesData: z
    .array(
      z.object({
        date: z.string().datetime(),
        amount: z.number().positive().describe('Sales amount for the transaction.'),
      })
    )
    .describe('An array of sales transactions for the period.'),
  expenseData: z
    .array(
      z.object({
        date: z.string().datetime(),
        amount: z.number().positive().describe('Expense amount for the transaction.'),
        category: z.string().describe('Category of the expense (e.g., delivery fees, packaging).'),
      })
    )
    .describe('An array of expense transactions for the period.'),
});
export type PerformanceSummaryInput = z.infer<typeof PerformanceSummaryInputSchema>;

const PerformanceSummaryOutputSchema = z.object({
  summary: z.string().describe('A concise overall summary of the business performance.'),
  keyInsights: z.array(z.string()).describe('A list of important insights or observations.'),
  trends: z
    .string()
    .describe(
      'Description of observed trends (e.g., increasing sales, specific expense categories growing).'
    ),
  overallHealthAssessment: z.string().describe("A short assessment of the business's financial health."),
});
export type PerformanceSummaryOutput = z.infer<typeof PerformanceSummaryOutputSchema>;

export async function generatePerformanceSummary(
  input: PerformanceSummaryInput
): Promise<PerformanceSummaryOutput> {
  return performanceSummaryFlow(input);
}

const performanceSummaryPrompt = ai.definePrompt({
  name: 'performanceSummaryPrompt',
  input: {schema: PerformanceSummaryInputSchema},
  output: {schema: PerformanceSummaryOutputSchema},
  prompt: `You are an expert financial analyst for a Blinkit seller. Your task is to provide a comprehensive weekly performance summary based on the provided sales and expense data.

Analyze the data for the period from {{{startDate}}} to {{{endDate}}}.

Sales Data:
{{#if salesData}}
{{#each salesData}}
  - Date: {{{date}}}, Amount: {{{amount}}}
{{/each}}
{{else}}
  No sales data available for this period.
{{/if}}

Expense Data:
{{#if expenseData}}
{{#each expenseData}}
  - Date: {{{date}}}, Amount: {{{amount}}}, Category: {{{category}}}
{{/each}}
{{else}}
  No expense data available for this period.
{{/if}}

Based on this data, provide:
1.  A concise overall summary of the business performance.
2.  Key insights or observations.
3.  Any notable trends (e.g., increasing sales, specific expense categories growing).
4.  An overall assessment of the business's financial health during this period.

Ensure the output is structured as a JSON object matching the PerformanceSummaryOutputSchema.`,
});

const performanceSummaryFlow = ai.defineFlow(
  {
    name: 'performanceSummaryFlow',
    inputSchema: PerformanceSummaryInputSchema,
    outputSchema: PerformanceSummaryOutputSchema,
  },
  async input => {
    const {output} = await performanceSummaryPrompt(input);
    return output!;
  }
);
