import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(10, 'Phone must be at least 10 digits'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['citizen', 'officer', 'admin']).default('citizen'),
  department: z.string().optional(),
  designation: z.string().optional(),
  officerId: z.string().optional(),
  wardZone: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const complaintCreateSchema = z.object({
  title: z.string().min(3, 'Title is required'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  rawVoiceTranscript: z.string().optional().nullable(),
  language: z.enum(['en', 'te', 'hi', 'other']).default('en'),
  category: z.enum([
    'Potholes & Roads',
    'Garbage & Waste',
    'Water Leakage / Drainage',
    'Street Lights & Electricity',
    'Public Health Hazard',
    'Stray Animals',
    'Park Maintenance',
    'Illegal Construction',
    'Other'
  ]).default('Other'),
  latitude: z.number().refine((val) => val >= -90 && val <= 90, 'Invalid latitude'),
  longitude: z.number().refine((val) => val >= -180 && val <= 180, 'Invalid longitude'),
  address: z.string().optional(),
  ward: z.string().optional(),
  landmark: z.string().optional(),
  media: z.array(z.object({
    url: z.string(),
    type: z.enum(['image', 'video']).default('image'),
    name: z.string().optional(),
  })).max(7, 'Cannot upload more than 5 photos and 2 videos').optional().default([]),
});

export const resolutionSubmitSchema = z.object({
  officerNotes: z.string().min(10, 'Resolution notes must be detailed'),
  laborHours: z.number().min(0).default(0),
  costIncurred: z.number().min(0).default(0),
  materialsUsed: z.array(z.object({
    item: z.string(),
    quantity: z.string(),
    cost: z.number().default(0)
  })).optional().default([]),
  media: z.array(z.object({
    url: z.string(),
    type: z.enum(['image', 'video']).default('image'),
    name: z.string().optional(),
  })).min(1, 'At least one resolution proof photo/video is required'),
});

export const citizenFeedbackSchema = z.object({
  status: z.enum(['Accepted', 'Rejected']),
  rating: z.number().min(1).max(5).optional(),
  comments: z.string().optional(),
});
