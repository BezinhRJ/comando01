export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      cv_canvases: {
        Row: {
          created_at: string
          data: Json
          id: string
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          data?: Json
          id?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          data?: Json
          id?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      cv_folders: {
        Row: {
          created_at: string
          id: string
          is_inbox: boolean
          name: string
          parent_id: string | null
          position: number
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_inbox?: boolean
          name: string
          parent_id?: string | null
          position?: number
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_inbox?: boolean
          name?: string
          parent_id?: string | null
          position?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cv_folders_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "cv_folders"
            referencedColumns: ["id"]
          },
        ]
      }
      cv_links: {
        Row: {
          created_at: string
          id: string
          kind: string
          source_id: string
          target_id: string | null
          target_title: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          kind?: string
          source_id: string
          target_id?: string | null
          target_title: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          kind?: string
          source_id?: string
          target_id?: string | null
          target_title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cv_links_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "cv_notes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cv_links_target_id_fkey"
            columns: ["target_id"]
            isOneToOne: false
            referencedRelation: "cv_notes"
            referencedColumns: ["id"]
          },
        ]
      }
      cv_module_access: {
        Row: {
          created_at: string
          expires_at: string | null
          id: string
          module_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          expires_at?: string | null
          id?: string
          module_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string | null
          id?: string
          module_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cv_module_access_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "cv_modules"
            referencedColumns: ["id"]
          },
        ]
      }
      cv_module_links: {
        Row: {
          id: string
          source_id: string
          target_id: string | null
          target_title: string
        }
        Insert: {
          id?: string
          source_id: string
          target_id?: string | null
          target_title: string
        }
        Update: {
          id?: string
          source_id?: string
          target_id?: string | null
          target_title?: string
        }
        Relationships: [
          {
            foreignKeyName: "cv_module_links_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "cv_module_notes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cv_module_links_target_id_fkey"
            columns: ["target_id"]
            isOneToOne: false
            referencedRelation: "cv_module_notes"
            referencedColumns: ["id"]
          },
        ]
      }
      cv_module_notes: {
        Row: {
          code: string
          content: string
          id: string
          module_id: string
          position: number
          title: string
        }
        Insert: {
          code: string
          content?: string
          id?: string
          module_id: string
          position?: number
          title: string
        }
        Update: {
          code?: string
          content?: string
          id?: string
          module_id?: string
          position?: number
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "cv_module_notes_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "cv_modules"
            referencedColumns: ["id"]
          },
        ]
      }
      cv_modules: {
        Row: {
          code: string
          created_at: string
          description: string
          id: string
          is_published: boolean
          title: string
        }
        Insert: {
          code: string
          created_at?: string
          description?: string
          id?: string
          is_published?: boolean
          title: string
        }
        Update: {
          code?: string
          created_at?: string
          description?: string
          id?: string
          is_published?: boolean
          title?: string
        }
        Relationships: []
      }
      cv_notes: {
        Row: {
          board: string | null
          career: string | null
          code: string
          content: string
          created_at: string
          folder_id: string | null
          id: string
          pinned: boolean
          properties: Json
          search: unknown
          status: string
          subject: string | null
          tags: string[]
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          board?: string | null
          career?: string | null
          code?: string
          content?: string
          created_at?: string
          folder_id?: string | null
          id?: string
          pinned?: boolean
          properties?: Json
          search?: unknown
          status?: string
          subject?: string | null
          tags?: string[]
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          board?: string | null
          career?: string | null
          code?: string
          content?: string
          created_at?: string
          folder_id?: string | null
          id?: string
          pinned?: boolean
          properties?: Json
          search?: unknown
          status?: string
          subject?: string | null
          tags?: string[]
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cv_notes_folder_id_fkey"
            columns: ["folder_id"]
            isOneToOne: false
            referencedRelation: "cv_folders"
            referencedColumns: ["id"]
          },
        ]
      }
      cv_onboarding: {
        Row: {
          completed_at: string | null
          steps: Json
          updated_at: string
          user_id: string
        }
        Insert: {
          completed_at?: string | null
          steps?: Json
          updated_at?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          steps?: Json
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      cv_reviews: {
        Row: {
          due_on: string
          ease: number
          id: string
          interval_days: number
          note_id: string
          repetitions: number
          user_id: string
        }
        Insert: {
          due_on?: string
          ease?: number
          id?: string
          interval_days?: number
          note_id: string
          repetitions?: number
          user_id: string
        }
        Update: {
          due_on?: string
          ease?: number
          id?: string
          interval_days?: number
          note_id?: string
          repetitions?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cv_reviews_note_id_fkey"
            columns: ["note_id"]
            isOneToOne: false
            referencedRelation: "cv_notes"
            referencedColumns: ["id"]
          },
        ]
      }
      cv_templates: {
        Row: {
          content: string
          created_at: string
          id: string
          name: string
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          name: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          name?: string
          user_id?: string
        }
        Relationships: []
      }
      cv_versions: {
        Row: {
          content: string
          created_at: string
          id: string
          note_id: string
          title: string
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          note_id: string
          title: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          note_id?: string
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cv_versions_note_id_fkey"
            columns: ["note_id"]
            isOneToOne: false
            referencedRelation: "cv_notes"
            referencedColumns: ["id"]
          },
        ]
      }
      group_members: {
        Row: {
          group_id: string
          id: string
          joined_at: string
          user_id: string
        }
        Insert: {
          group_id: string
          id?: string
          joined_at?: string
          user_id: string
        }
        Update: {
          group_id?: string
          id?: string
          joined_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_members_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      groups: {
        Row: {
          created_at: string
          description: string
          id: string
          name: string
          slug: string
        }
        Insert: {
          created_at?: string
          description?: string
          id?: string
          name: string
          slug: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          name?: string
          slug?: string
        }
        Relationships: []
      }
      medals: {
        Row: {
          code: string
          criteria: Json
          description: string
          display_order: number
          id: string
          insignia: string
          is_active: boolean
          name: string
        }
        Insert: {
          code: string
          criteria?: Json
          description: string
          display_order?: number
          id?: string
          insignia?: string
          is_active?: boolean
          name: string
        }
        Update: {
          code?: string
          criteria?: Json
          description?: string
          display_order?: number
          id?: string
          insignia?: string
          is_active?: boolean
          name?: string
        }
        Relationships: []
      }
      mission_calendar_events: {
        Row: {
          completed: boolean
          created_at: string
          id: string
          is_review: boolean
          mission_id: string | null
          plan_id: string
          scheduled_date: string
          subject_id: string | null
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          completed?: boolean
          created_at?: string
          id?: string
          is_review?: boolean
          mission_id?: string | null
          plan_id: string
          scheduled_date: string
          subject_id?: string | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          completed?: boolean
          created_at?: string
          id?: string
          is_review?: boolean
          mission_id?: string | null
          plan_id?: string
          scheduled_date?: string
          subject_id?: string | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mission_calendar_events_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "missions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mission_calendar_events_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "study_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mission_calendar_events_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mission_calendar_events_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      mission_notes: {
        Row: {
          id: string
          mission_id: string
          note: string
          updated_at: string
          user_id: string
        }
        Insert: {
          id?: string
          mission_id: string
          note?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          id?: string
          mission_id?: string
          note?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mission_notes_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "missions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mission_notes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      mission_progress: {
        Row: {
          completed: boolean
          completed_at: string | null
          id: string
          mission_id: string
          studied_minutes: number
          updated_at: string
          user_id: string
        }
        Insert: {
          completed?: boolean
          completed_at?: string | null
          id?: string
          mission_id: string
          studied_minutes?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          completed?: boolean
          completed_at?: string | null
          id?: string
          mission_id?: string
          studied_minutes?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mission_progress_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "missions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mission_progress_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      mission_source_progress: {
        Row: {
          completed: boolean
          id: string
          mission_id: string
          source_index: number
          updated_at: string
          user_id: string
        }
        Insert: {
          completed?: boolean
          id?: string
          mission_id: string
          source_index: number
          updated_at?: string
          user_id: string
        }
        Update: {
          completed?: boolean
          id?: string
          mission_id?: string
          source_index?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mission_source_progress_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "missions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mission_source_progress_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      missions: {
        Row: {
          attention: string | null
          code: string
          description: string
          doctrine: string[]
          estimated_minutes: number
          id: string
          plan_id: string
          position: number
          sources: Json
          subject_id: string | null
          title: string
          updated_at: string
        }
        Insert: {
          attention?: string | null
          code: string
          description?: string
          doctrine?: string[]
          estimated_minutes?: number
          id?: string
          plan_id: string
          position?: number
          sources?: Json
          subject_id?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          attention?: string | null
          code?: string
          description?: string
          doctrine?: string[]
          estimated_minutes?: number
          id?: string
          plan_id?: string
          position?: number
          sources?: Json
          subject_id?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "missions_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "study_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "missions_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      plan_access: {
        Row: {
          created_at: string
          expires_at: string | null
          granted_by: string | null
          id: string
          plan_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          expires_at?: string | null
          granted_by?: string | null
          id?: string
          plan_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string | null
          granted_by?: string | null
          id?: string
          plan_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "plan_access_granted_by_fkey"
            columns: ["granted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "plan_access_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "study_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "plan_access_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      plan_activations: {
        Row: {
          active: boolean
          created_at: string
          daily_hours: number
          id: string
          plan_id: string
          start_date: string
          target_date: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          active?: boolean
          created_at?: string
          daily_hours?: number
          id?: string
          plan_id: string
          start_date?: string
          target_date?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          active?: boolean
          created_at?: string
          daily_hours?: number
          id?: string
          plan_id?: string
          start_date?: string
          target_date?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "plan_activations_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "study_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "plan_activations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_path: string | null
          bio: string
          created_at: string
          current_medal: string
          display_name: string
          id: string
          phone: string | null
          phone_required: boolean
          public_profile: boolean
          updated_at: string
        }
        Insert: {
          avatar_path?: string | null
          bio?: string
          created_at?: string
          current_medal?: string
          display_name?: string
          id: string
          phone?: string | null
          phone_required?: boolean
          public_profile?: boolean
          updated_at?: string
        }
        Update: {
          avatar_path?: string | null
          bio?: string
          created_at?: string
          current_medal?: string
          display_name?: string
          id?: string
          phone?: string | null
          phone_required?: boolean
          public_profile?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      shop_products: {
        Row: {
          category: string
          created_at: string
          description: string
          display_order: number
          id: string
          image_path: string | null
          is_active: boolean
          name: string
          price_cents: number
        }
        Insert: {
          category?: string
          created_at?: string
          description?: string
          display_order?: number
          id?: string
          image_path?: string | null
          is_active?: boolean
          name: string
          price_cents?: number
        }
        Update: {
          category?: string
          created_at?: string
          description?: string
          display_order?: number
          id?: string
          image_path?: string | null
          is_active?: boolean
          name?: string
          price_cents?: number
        }
        Relationships: []
      }
      simulation_answers: {
        Row: {
          attempt_id: string
          id: string
          is_correct: boolean | null
          question_id: string
          selected_option: string | null
        }
        Insert: {
          attempt_id: string
          id?: string
          is_correct?: boolean | null
          question_id: string
          selected_option?: string | null
        }
        Update: {
          attempt_id?: string
          id?: string
          is_correct?: boolean | null
          question_id?: string
          selected_option?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "simulation_answers_attempt_id_fkey"
            columns: ["attempt_id"]
            isOneToOne: false
            referencedRelation: "simulation_attempts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "simulation_answers_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "simulation_questions"
            referencedColumns: ["id"]
          },
        ]
      }
      simulation_attempts: {
        Row: {
          annulled_count: number
          correct_count: number
          elapsed_seconds: number
          id: string
          incorrect_count: number
          score: number | null
          simulation_id: string
          started_at: string
          status: string
          submitted_at: string | null
          user_id: string
        }
        Insert: {
          annulled_count?: number
          correct_count?: number
          elapsed_seconds?: number
          id?: string
          incorrect_count?: number
          score?: number | null
          simulation_id: string
          started_at?: string
          status?: string
          submitted_at?: string | null
          user_id: string
        }
        Update: {
          annulled_count?: number
          correct_count?: number
          elapsed_seconds?: number
          id?: string
          incorrect_count?: number
          score?: number | null
          simulation_id?: string
          started_at?: string
          status?: string
          submitted_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "simulation_attempts_simulation_id_fkey"
            columns: ["simulation_id"]
            isOneToOne: false
            referencedRelation: "simulations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "simulation_attempts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      simulation_covers: {
        Row: {
          cover_path: string
          simulation_key: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          cover_path: string
          simulation_key: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          cover_path?: string
          simulation_key?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      simulation_questions: {
        Row: {
          correct_option: string | null
          id: string
          options: Json
          position: number
          simulation_id: string
          statement: string
          subject_id: string | null
        }
        Insert: {
          correct_option?: string | null
          id?: string
          options?: Json
          position: number
          simulation_id: string
          statement: string
          subject_id?: string | null
        }
        Update: {
          correct_option?: string | null
          id?: string
          options?: Json
          position?: number
          simulation_id?: string
          statement?: string
          subject_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "simulation_questions_simulation_id_fkey"
            columns: ["simulation_id"]
            isOneToOne: false
            referencedRelation: "simulations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "simulation_questions_subject_id_fkey"
            columns: ["subject_id"]
            isOneToOne: false
            referencedRelation: "subjects"
            referencedColumns: ["id"]
          },
        ]
      }
      simulations: {
        Row: {
          board: string
          career: string
          code: string
          created_at: string
          display_order: number
          duration_minutes: number
          id: string
          image_key: string
          institution: string
          is_free: boolean
          is_published: boolean
          phase: string
          question_count: number
          short: string
          title: string
        }
        Insert: {
          board: string
          career: string
          code: string
          created_at?: string
          display_order?: number
          duration_minutes?: number
          id?: string
          image_key?: string
          institution: string
          is_free?: boolean
          is_published?: boolean
          phase: string
          question_count?: number
          short?: string
          title: string
        }
        Update: {
          board?: string
          career?: string
          code?: string
          created_at?: string
          display_order?: number
          duration_minutes?: number
          id?: string
          image_key?: string
          institution?: string
          is_free?: boolean
          is_published?: boolean
          phase?: string
          question_count?: number
          short?: string
          title?: string
        }
        Relationships: []
      }
      study_plans: {
        Row: {
          access_level: string
          category: string
          code: string
          cover_path: string | null
          created_at: string
          description: string
          id: string
          is_published: boolean
          owner_id: string | null
          review_threshold: number
          source_plan_id: string | null
          title: string
          updated_at: string
        }
        Insert: {
          access_level?: string
          category?: string
          code: string
          cover_path?: string | null
          created_at?: string
          description?: string
          id?: string
          is_published?: boolean
          owner_id?: string | null
          review_threshold?: number
          source_plan_id?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          access_level?: string
          category?: string
          code?: string
          cover_path?: string | null
          created_at?: string
          description?: string
          id?: string
          is_published?: boolean
          owner_id?: string | null
          review_threshold?: number
          source_plan_id?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "study_plans_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "study_plans_source_plan_id_fkey"
            columns: ["source_plan_id"]
            isOneToOne: false
            referencedRelation: "study_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      study_sessions: {
        Row: {
          accuracy: number | null
          calendar_event_id: string | null
          correct_answers: number
          created_at: string
          id: string
          mission_id: string
          plan_id: string
          questions: number
          studied_on: string
          studied_seconds: number
          user_id: string
        }
        Insert: {
          accuracy?: number | null
          calendar_event_id?: string | null
          correct_answers?: number
          created_at?: string
          id?: string
          mission_id: string
          plan_id: string
          questions?: number
          studied_on?: string
          studied_seconds?: number
          user_id: string
        }
        Update: {
          accuracy?: number | null
          calendar_event_id?: string | null
          correct_answers?: number
          created_at?: string
          id?: string
          mission_id?: string
          plan_id?: string
          questions?: number
          studied_on?: string
          studied_seconds?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "study_sessions_calendar_event_id_fkey"
            columns: ["calendar_event_id"]
            isOneToOne: false
            referencedRelation: "mission_calendar_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "study_sessions_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "missions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "study_sessions_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "study_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "study_sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      subjects: {
        Row: {
          display_order: number
          id: string
          name: string
          slug: string
        }
        Insert: {
          display_order?: number
          id?: string
          name: string
          slug: string
        }
        Update: {
          display_order?: number
          id?: string
          name?: string
          slug?: string
        }
        Relationships: []
      }
      user_medals: {
        Row: {
          awarded_at: string
          id: string
          medal_id: string
          user_id: string
        }
        Insert: {
          awarded_at?: string
          id?: string
          medal_id: string
          user_id: string
        }
        Update: {
          awarded_at?: string
          id?: string
          medal_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_medals_medal_id_fkey"
            columns: ["medal_id"]
            isOneToOne: false
            referencedRelation: "medals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_medals_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      cv_has_module: { Args: { _module_id: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const
