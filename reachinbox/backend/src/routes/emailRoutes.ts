/**
 * Email API Routes
 * 
 * REST API endpoints for scheduling and querying emails.
 * Handles request validation, CSV parsing, and job creation.
 */

import express, { Request, Response } from 'express';
import { z } from 'zod';
import { parse } from 'csv-parse/sync';
import { addEmailJob } from '../queues/emailQueue';
import { createScheduledEmail } from '../models/EmailModel';
import { getScheduledEmails, getSentEmails } from '../models/EmailModel';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();

// Validation schema for schedule email request
const scheduleEmailSchema = z.object({
  subject: z.string().min(1, 'Subject is required'),
  body: z.string().min(1, 'Body is required'),
  recipients: z.array(z.string().email()).min(1, 'At least one recipient is required'),
  startTime: z.string().datetime(),
  delayBetweenEmails: z.number().int().min(0).default(5000),
  hourlyLimit: z.number().int().min(1).optional(),
});

/**
 * POST /api/schedule-email
 * Schedule bulk emails for sending
 */
router.post('/schedule-email', async (req: Request, res: Response) => {
  try {
    // Validate request body
    const validatedData = scheduleEmailSchema.parse(req.body);
    const {
      subject,
      body,
      recipients,
      startTime,
      delayBetweenEmails,
      hourlyLimit,
    } = validatedData;

    const startDate = new Date(startTime);
    const now = new Date();

    // Validate start time is in the future
    if (startDate <= now) {
      return res.status(400).json({
        success: false,
        error: 'Start time must be in the future',
      });
    }

    // Calculate initial delay
    const initialDelay = startDate.getTime() - now.getTime();

    // Create jobs for each recipient
    const jobIds: string[] = [];
    let delayOffset = 0;

    for (const recipient of recipients) {
      const jobId = `email-${uuidv4()}`;
      const scheduledTime = new Date(startDate.getTime() + delayOffset);

      // Create scheduled email record in database
      await createScheduledEmail({
        job_id: jobId,
        recipient_email: recipient,
        subject,
        body,
        scheduled_time: scheduledTime,
        status: 'pending',
      });

      // Add job to queue with calculated delay
      const totalDelay = initialDelay + delayOffset;
      await addEmailJob(
        {
          recipientEmail: recipient,
          subject,
          body,
          scheduledTime,
          jobId,
        },
        totalDelay
      );

      jobIds.push(jobId);
      delayOffset += delayBetweenEmails;
    }

    res.json({
      success: true,
      jobId: `batch-${uuidv4()}`, // Batch ID for tracking
      scheduledCount: recipients.length,
      message: `Scheduled ${recipients.length} emails`,
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: 'Validation error',
        details: error.errors,
      });
    }

    console.error('Error scheduling emails:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to schedule emails',
      message: error.message,
    });
  }
});

/**
 * POST /api/schedule-email-csv
 * Schedule emails from CSV file upload
 */
router.post('/schedule-email-csv', async (req: Request, res: Response) => {
  try {
    // Check if CSV file is uploaded
    if (!req.body.csvData) {
      return res.status(400).json({
        success: false,
        error: 'CSV data is required',
      });
    }

    // Parse CSV
    const records = parse(req.body.csvData, {
      columns: false,
      skip_empty_lines: true,
      trim: true,
    });

    // Extract email addresses (assuming first column or entire row)
    const recipients: string[] = [];
    for (const record of records) {
      // Handle both comma-separated and line-separated formats
      const emails = Array.isArray(record) ? record : [record];
      for (const email of emails) {
        const trimmed = String(email).trim();
        if (trimmed && trimmed.includes('@')) {
          recipients.push(trimmed);
        }
      }
    }

    if (recipients.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No valid email addresses found in CSV',
      });
    }

    // Validate other fields
    const { subject, body, startTime, delayBetweenEmails } = req.body;

    if (!subject || !body || !startTime) {
      return res.status(400).json({
        success: false,
        error: 'Subject, body, and startTime are required',
      });
    }

    // Use the same scheduling logic
    const validatedData = scheduleEmailSchema.parse({
      subject,
      body,
      recipients,
      startTime,
      delayBetweenEmails: delayBetweenEmails || 5000,
    });

    const startDate = new Date(validatedData.startTime);
    const now = new Date();

    if (startDate <= now) {
      return res.status(400).json({
        success: false,
        error: 'Start time must be in the future',
      });
    }

    const initialDelay = startDate.getTime() - now.getTime();
    const jobIds: string[] = [];
    let delayOffset = 0;

    for (const recipient of validatedData.recipients) {
      const jobId = `email-${uuidv4()}`;
      const scheduledTime = new Date(startDate.getTime() + delayOffset);

      await createScheduledEmail({
        job_id: jobId,
        recipient_email: recipient,
        subject: validatedData.subject,
        body: validatedData.body,
        scheduled_time: scheduledTime,
        status: 'pending',
      });

      const totalDelay = initialDelay + delayOffset;
      await addEmailJob(
        {
          recipientEmail: recipient,
          subject: validatedData.subject,
          body: validatedData.body,
          scheduledTime,
          jobId,
        },
        totalDelay
      );

      jobIds.push(jobId);
      delayOffset += validatedData.delayBetweenEmails;
    }

    res.json({
      success: true,
      jobId: `batch-${uuidv4()}`,
      scheduledCount: validatedData.recipients.length,
      message: `Scheduled ${validatedData.recipients.length} emails from CSV`,
    });
  } catch (error: any) {
    console.error('Error scheduling emails from CSV:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to schedule emails from CSV',
      message: error.message,
    });
  }
});

/**
 * GET /api/scheduled-emails
 * Get all scheduled (pending) emails
 */
router.get('/scheduled-emails', async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;

    const emails = await getScheduledEmails(page, limit);

    res.json({
      success: true,
      data: emails,
      page,
      limit,
    });
  } catch (error: any) {
    console.error('Error fetching scheduled emails:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch scheduled emails',
      message: error.message,
    });
  }
});

/**
 * GET /api/sent-emails
 * Get all sent (completed) emails
 */
router.get('/sent-emails', async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;

    const emails = await getSentEmails(page, limit);

    res.json({
      success: true,
      data: emails,
      page,
      limit,
    });
  } catch (error: any) {
    console.error('Error fetching sent emails:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch sent emails',
      message: error.message,
    });
  }
});

export default router;
