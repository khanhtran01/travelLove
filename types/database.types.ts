
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          full_name: string | null
          avatar_url: string | null
          created_at: string
        }
        Insert: {
          id?: string
          email: string
          full_name?: string | null
          avatar_url?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string | null
          avatar_url?: string | null
          created_at?: string
        }
      }
      trips: {
        Row: {
          id: string
          user_id: string
          title: string
          description: string | null
          start_date: string
          end_date: string
          destination: string
          cover_image_url: string | null
          total_budget: number
          actual_cost: number
          status: 'planning' | 'ongoing' | 'completed'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          description?: string | null
          start_date: string
          end_date: string
          destination: string
          cover_image_url?: string | null
          total_budget?: number
          actual_cost?: number
          status?: 'planning' | 'ongoing' | 'completed'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          description?: string | null
          start_date?: string
          end_date?: string
          destination?: string
          cover_image_url?: string | null
          total_budget?: number
          actual_cost?: number
          status?: 'planning' | 'ongoing' | 'completed'
          created_at?: string
          updated_at?: string
        }
      }
      itinerary_items: {
        Row: {
          id: string
          trip_id: string
          day_number: number
          time: string | null
          location_name: string
          address: string | null
          latitude: number | null
          longitude: number | null
          activity_type: 'sightseeing' | 'dining' | 'accommodation' | 'transport' | 'other' | null
          notes: string | null
          estimated_cost: number
          actual_cost: number
          duration_minutes: number | null
          order_index: number
          created_at: string
        }
        Insert: {
          id?: string
          trip_id: string
          day_number: number
          time?: string | null
          location_name: string
          address?: string | null
          latitude?: number | null
          longitude?: number | null
          activity_type?: 'sightseeing' | 'dining' | 'accommodation' | 'transport' | 'other' | null
          notes?: string | null
          estimated_cost?: number
          actual_cost?: number
          duration_minutes?: number | null
          order_index: number
          created_at?: string
        }
        Update: {
          id?: string
          trip_id?: string
          day_number?: number
          time?: string | null
          location_name?: string
          address?: string | null
          latitude?: number | null
          longitude?: number | null
          activity_type?: 'sightseeing' | 'dining' | 'accommodation' | 'transport' | 'other' | null
          notes?: string | null
          estimated_cost?: number
          actual_cost?: number
          duration_minutes?: number | null
          order_index?: number
          created_at?: string
        }
      }
      expenses: {
        Row: {
          id: string
          trip_id: string
          itinerary_item_id: string | null
          category: 'food' | 'transport' | 'accommodation' | 'activities' | 'shopping' | 'other'
          amount: number
          currency: string
          description: string | null
          date: string
          paid_by: string | null
          receipt_image_url: string | null
          created_at: string
        }
        Insert: {
          id?: string
          trip_id: string
          itinerary_item_id?: string | null
          category: 'food' | 'transport' | 'accommodation' | 'activities' | 'shopping' | 'other'
          amount: number
          currency?: string
          description?: string | null
          date: string
          paid_by?: string | null
          receipt_image_url?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          trip_id?: string
          itinerary_item_id?: string | null
          category?: 'food' | 'transport' | 'accommodation' | 'activities' | 'shopping' | 'other'
          amount?: number
          currency?: string
          description?: string | null
          date?: string
          paid_by?: string | null
          receipt_image_url?: string | null
          created_at?: string
        }
      }
      media: {
        Row: {
          id: string
          trip_id: string
          itinerary_item_id: string | null
          cloudinary_public_id: string
          url: string
          thumbnail_url: string | null
          type: 'image' | 'video'
          caption: string | null
          taken_at: string | null
          location: string | null
          uploaded_at: string
        }
        Insert: {
          id?: string
          trip_id: string
          itinerary_item_id?: string | null
          cloudinary_public_id: string
          url: string
          thumbnail_url?: string | null
          type: 'image' | 'video'
          caption?: string | null
          taken_at?: string | null
          location?: string | null
          uploaded_at?: string
        }
        Update: {
          id?: string
          trip_id?: string
          itinerary_item_id?: string | null
          cloudinary_public_id?: string
          url?: string
          thumbnail_url?: string | null
          type?: 'image' | 'video'
          caption?: string | null
          taken_at?: string | null
          location?: string | null
          uploaded_at?: string
        }
      }
      trip_shared_with: {
        Row: {
          id: string
          trip_id: string
          user_id: string
          role: 'owner' | 'editor' | 'viewer'
          created_at: string
        }
        Insert: {
          id?: string
          trip_id: string
          user_id: string
          role?: 'owner' | 'editor' | 'viewer'
          created_at?: string
        }
        Update: {
          id?: string
          trip_id?: string
          user_id?: string
          role?: 'owner' | 'editor' | 'viewer'
          created_at?: string
        }
      }
    }
  }
}
