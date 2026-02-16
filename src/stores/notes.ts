import { ref } from 'vue'
import { defineStore } from 'pinia'
import { supabase } from '../lib/supabase'
import { useAuthStore } from './auth'

interface Note {
  id?: string;
  user_id?: string;
  title: string;
  content: string;
  color?: string;
  is_synced?: boolean;
  created_at?: string;
  updated_at?: string;
}

const PAGE_LIMIT = 10;


export const useNotesStore = defineStore('notes', () => {
  const notes = ref<Note[]>([])
  const loading = ref(false)
  const hasMore = ref(true)

  // -- Helpers --
  const getLocalNotes = (): Note[] => {
    const local = localStorage.getItem('guest_notes')
    return local ? JSON.parse(local) : []
  }

  const saveLocalNotes = (newNotes: Note[]) => {
    localStorage.setItem('guest_notes', JSON.stringify(newNotes))
    notes.value = newNotes
  }

  // Fetch Notes
  const fetchNotes = async (isLoadMore = false, searchQuery = '') => {
    if (loading.value) return
    loading.value = true
    const authStore = useAuthStore()

    const MAX_RETRIES = 3;
    
    // Calculate range
    const from = isLoadMore ? notes.value.length : 0
    const to = from + PAGE_LIMIT - 1

    for (let i = 0; i < MAX_RETRIES; i++) {
        try {
            if (authStore.user) {
              // Authenticated: Fetch from Supabase with timeout
              let query = supabase
                .from('notes')
                .select('*')
                .order('created_at', { ascending: false })
                .range(from, to)

              if (searchQuery) {
                  query = query.or(`title.ilike.%${searchQuery}%,content.ilike.%${searchQuery}%`)
              }
                
              // Create a timeout promise that rejects after 5 seconds
              const timeoutPromise = new Promise<{ data: any, error: any }>((_, reject) => 
                setTimeout(() => reject(new Error('Network timeout')), 5000)
              );

              // Race them
              const { data, error } = await Promise.race([query, timeoutPromise]) as any;
              
              if (error) throw error; // Throw to trigger retry
              
              if (isLoadMore) {
                  notes.value.push(...(data || []))
              } else {
                  notes.value = data || []
              }
              
              hasMore.value = (data || []).length === PAGE_LIMIT
              break; // Success, exit loop
            } else {
              // Guest: Fetch from Local Storage (Client-side pagination simulation)
              const local = getLocalNotes()
              let filtered = local
              
              if (searchQuery) {
                  const q = searchQuery.toLowerCase()
                  filtered = local.filter(n => 
                      n.title.toLowerCase().includes(q) || 
                      n.content.toLowerCase().includes(q)
                  )
              }
              
              // Sort by created_at desc (already assumed sorted but good to ensure)
              filtered.sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime())

              const paginated = filtered.slice(from, from + PAGE_LIMIT)
              
              if (isLoadMore) {
                  notes.value.push(...paginated)
              } else {
                  // If searching locally, we just replace/show result. 
                  // But for consistency with "append" logic:
                  notes.value = paginated
              }
              
              hasMore.value = paginated.length === PAGE_LIMIT
              break; // Success
            }
        } catch (err: any) {
            console.warn(`Fetch attempt ${i + 1} failed:`, err.message || err)
            
            if (i === MAX_RETRIES - 1) {
                console.error('All fetch attempts failed.')
            } else {
                await new Promise(r => setTimeout(r, 1000 * (i + 1)))
            }
        }
    }
    
    loading.value = false
  }

  // Add Note
  const addNote = async (note: { title: string, content: string, color?: string }) => {
    const authStore = useAuthStore()
    loading.value = true;
    
    try {
        console.log('Adding note, user:', authStore.user?.email || 'Guest');
        if (authStore.user) {
          const { data, error } = await supabase
            .from('notes')
            .insert({
              user_id: authStore.user.id,
              title: note.title,
              content: note.content,
              color: note.color,
              created_at: new Date().toISOString()
            })
            .select()
            .single() // Return the created object

           if (error) {
             console.error('Error adding note:', error)
             alert(`Failed to add note: ${error.message}`)
           } else if (data) {
             notes.value.unshift(data)
           }
        } else {
          const newNote: Note = {
            id: crypto.randomUUID(),
            title: note.title,
            content: note.content,
            color: note.color,
            created_at: new Date().toISOString(),
            is_synced: false
          }
          const currentNotes = getLocalNotes()
          currentNotes.unshift(newNote)
          saveLocalNotes(currentNotes)
        }
    } finally {
        loading.value = false;
    }
  }

  // Update Note
  const updateNote = async (id: string, updates: Partial<Note>) => {
    const authStore = useAuthStore()

    if (authStore.user) {
       const { error } = await supabase
        .from('notes')
        .update(updates)
        .eq('id', id)
      
      if (error) console.error('Error updating note:', error)
      else {
        const index = notes.value.findIndex(n => n.id === id)
        if (index !== -1) {
            notes.value[index] = { ...notes.value[index], ...updates } as Note
        }
      }
    } else {
      const currentNotes = getLocalNotes()
      const index = currentNotes.findIndex(n => n.id === id)
      if (index !== -1) {
        currentNotes[index] = { ...currentNotes[index], ...updates, updated_at: new Date().toISOString() } as Note
        saveLocalNotes(currentNotes)
      }
    }
  }

  // Delete Note
  const deleteNote = async (id: string) => {
    const authStore = useAuthStore()
    
    if (authStore.user) {
       const { error } = await supabase
        .from('notes')
        .delete()
        .eq('id', id)
       
       if (error) console.error('Error deleting note:', error)
       else {
         notes.value = notes.value.filter(n => n.id !== id)
       }
    } else {
      const currentNotes = getLocalNotes()
      const filtered = currentNotes.filter(n => n.id !== id)
      saveLocalNotes(filtered)
    }
  }

  // Sync Local Notes
  const syncLocalNotesToSupabase = async () => {
    const authStore = useAuthStore()
    if (!authStore.user) return

    const localNotes = getLocalNotes()
    // Explicitly type or ensure we filter correctly
    const unsynced = localNotes

    if (unsynced.length === 0) return

    console.log(`Syncing ${unsynced.length} notes...`)

    // Map to Supabase schema
    const userId = authStore.user.id
    const toInsert = unsynced.map(n => ({
      user_id: userId,
      title: n.title,
      content: n.content,
      color: n.color,
      // created_at: n.created_at // Use original created_at
    }))

    const { data, error } = await supabase
      .from('notes')
      .insert(toInsert)
      .select()

    if (error) {
      console.error('Sync failed:', error)
    } else {
      console.log('Sync successful, clearing local guest cache')
      localStorage.removeItem('guest_notes')
      // After sync, fetch fresh data from server
      await fetchNotes()
    }
  }

  const clearNotes = () => {
    notes.value = []
  }

  return { 
    notes, 
    loading, 
    hasMore,
    fetchNotes, 
    addNote, 
    updateNote, 
    deleteNote, 
    syncLocalNotesToSupabase,
    clearNotes
  }
})
