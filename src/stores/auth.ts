import { ref } from 'vue'
import { defineStore } from 'pinia'
import { supabase } from '../lib/supabase'
import { useNotesStore } from './notes'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<any>(null)
  const profile = ref<any>(null)
  const session = ref<any>(null)
  const loading = ref(true)

  // const notesStore = useNotesStore() // Removed from top-level to avoid circular dependency

  /* 
    Schema:
    - id (uuid, references auth.users)
    - full_name (text)
    - avatar_url (text)
    - created_at (timestamptz)
  */

  const fetchProfile = async () => {
    if (!user.value) return;

    try {
        const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', user.value.id)
            .single()

        if (error && error.code !== 'PGRST116') { // PGRST116 = Row not found
            console.error('Error fetching profile:', error)
        }

        if (data) {
            profile.value = data
        } else {
            // Profile doesn't exist, create it from metadata
            await upsertProfile()
        }
    } catch (e) {
        console.error('Exception fetching profile:', e)
    }
  }

  const upsertProfile = async () => {
    if (!user.value) return;

    // Aligning with user provided schema: id, full_name, avatar_url
    const updates = {
        id: user.value.id,
        full_name: user.value.user_metadata.full_name || user.value.user_metadata.name || user.value.email?.split('@')[0],
        avatar_url: user.value.user_metadata.picture || user.value.user_metadata.avatar_url,
        // created_at is default now(), no need to send
    }

    const { data, error } = await supabase
        .from('profiles')
        .upsert(updates)
        .select()
        .single()

    if (error) {
        console.error('Error upserting profile:', error)
    } else {
        profile.value = data
    }
  }

  const initialized = ref(false)

  // Initialize Auth
  const init = async () => {
    if (initialized.value) return // Prevent duplicate init
    
    loading.value = true
    
    // Get initial session
    const { data } = await supabase.auth.getSession()
    session.value = data.session
    user.value = data.session?.user || null
    
    const notesStore = useNotesStore() 

    if (user.value) {
      console.log('User authenticated:', user.value.email)
      await fetchProfile() // Fetch profile
      await notesStore.syncLocalNotesToSupabase()
      await notesStore.fetchNotes()
    } else {
      console.log('Guest mode active')
      notesStore.fetchNotes()
    }

    // Listen for auth changes
    supabase.auth.onAuthStateChange(async (event, _session) => {
      console.log(`Auth event: ${event}`, _session?.user?.email)
      
      const sessionChanged = session.value?.access_token !== _session?.access_token;
      
      session.value = _session
      user.value = _session?.user || null
      
      const ns = useNotesStore() 

      if (event === 'SIGNED_IN' && user.value) {
         await fetchProfile() // Fetch profile on sign in
         await ns.syncLocalNotesToSupabase()
         await ns.fetchNotes()
      } else if (event === 'SIGNED_OUT') {
         profile.value = null // Clear profile
         ns.fetchNotes() 
      } else if (event === 'TOKEN_REFRESHED' && user.value) {
         if (ns.notes.length === 0) {
            await ns.fetchNotes()
         }
         if (!profile.value) {
             await fetchProfile()
         }
      }
    })

    initialized.value = true
    loading.value = false
  }

  const loginWithGoogle = async () => {
    // Detect if running in Capacitor (native platform)
    const isCapacitor = (window as any).Capacitor?.isNativePlatform();
    
    const redirectTo = isCapacitor 
        ? 'com.id.noteapp://login-callback' // Deep link for mobile
        : window.location.origin;       // Standard web URL

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo,
        skipBrowserRedirect: isCapacitor, // We handle the redirect manually if native
        queryParams: {
            access_type: 'offline',
            prompt: 'consent'
        }
      }
    })

    if (error) {
        console.error('Login error:', error.message);
        return;
    }

    if (isCapacitor && data?.url) {
        // Open the auth URL in an in-app browser
        // We need to import Browser from @capacitor/browser, but since it might not be installed yet 
        // or we want to avoid strict dependency if running on web, we can use dynamic import or assume it's there.
        // For now, let's assume the user will install it.
        try {
            const { Browser } = await import('@capacitor/browser');
            await Browser.open({ url: data.url });
        } catch (e) {
            console.error('Failed to open browser:', e);
            // Fallback if browser plugin is missing
            window.location.href = data.url; 
        }
    }
  }

  const logout = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) console.error('Logout error:', error.message)
    user.value = null
    profile.value = null
  }

  return { user, profile, session, loading, init, loginWithGoogle, logout }
})
