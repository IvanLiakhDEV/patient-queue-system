import { z } from 'zod';

export const ticketParamsSchema = z.object({
    ticketId: z.string().regex(/^[a-f\d]{24}$/i, 'Некоректний ідентифікатор талона'),
});
