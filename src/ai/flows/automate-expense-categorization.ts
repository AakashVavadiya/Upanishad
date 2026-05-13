'use server';
/**
 * @fileOverview An AI agent for automatically categorizing expenses based on their details.
 *
 * - automateExpenseCategorization - A function that handles the expense categorization process.
 * - AutomateExpenseCategorizationInput - The input type for the automateExpenseCategorization function.
 * - AutomateExpenseCategorizationOutput - The return type for the automateExpenseCategorization function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AutomateExpenseCategorizationInputSchema = z.object({
  description: z
    .string()
    .describe('A detailed description of the expense.'),
  amount: z.number().describe('The amount of the expense.'),
  date: z
    .string()
    .describe('The date the expense was incurred (e.g., "YYYY-MM-DD").'),
});
export type AutomateExpenseCategorizationInput = z.infer<
  typeof AutomateExpenseCategorizationInputSchema
>;

const AutomateExpenseCategorizationOutputSchema = z.object({
  category: z
    .enum([
      'Delivery Fees',
      'Packaging Supplies',
      'Marketing/Advertising',
      'Platform Commissions',
      'Office Supplies',
      'Utilities',
      'Miscellaneous',
      'Other',
    ])
    .describe('The suggested category for the expense.'),
  reasoning: z
    .string()
    .describe('An explanation for why the expense was assigned to this category.'),
});
export type AutomateExpenseCategorizationOutput = z.infer<
  typeof AutomateExpenseCategorizationOutputSchema
>;

export async function automateExpenseCategorization(
  input: AutomateExpenseCategorizationInput
): Promise<AutomateExpenseCategorizationOutput> {
  return automateExpenseCategorizationFlow(input);
}

const expenseCategorizationPrompt = ai.definePrompt({
  name: 'expenseCategorizationPrompt',
  input: {schema: AutomateExpenseCategorizationInputSchema},
  output: {schema: AutomateExpenseCategorizationOutputSchema},
  prompt: `You are an AI assistant specialized in categorizing business expenses for an e-commerce seller.

Categorize the following expense into one of the predefined categories:
- 'Delivery Fees': Expenses related to shipping products to customers or receiving supplies.
- 'Packaging Supplies': Costs for packaging materials like boxes, tape, bubble wrap, etc.
- 'Marketing/Advertising': Expenses for promoting products or the business.
- 'Platform Commissions': Fees charged by the selling platform (e.g., Blinkit).
- 'Office Supplies': General office-related purchases like pens, paper, printer ink.
- 'Utilities': Costs for services like electricity, internet, water, if directly attributable to the business.
- 'Miscellaneous': For expenses that do not fit into other specific categories.
- 'Other': Use this if none of the above categories are suitable.

Expense Details:
Description: {{{description}}}
Amount: {{{amount}}}
Date: {{{date}}}

Carefully analyze the description and amount to determine the most appropriate category. Provide a brief reasoning for your choice.`,
});

const automateExpenseCategorizationFlow = ai.defineFlow(
  {
    name: 'automateExpenseCategorizationFlow',
    inputSchema: AutomateExpenseCategorizationInputSchema,
    outputSchema: AutomateExpenseCategorizationOutputSchema,
  },
  async input => {
    const {output} = await expenseCategorizationPrompt(input);
    return output!;
  }
);
