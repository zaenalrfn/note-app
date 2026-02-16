<script setup lang="ts">
import { onMounted } from 'vue';
import { RouterView } from 'vue-router'
import { useAuthStore } from '@/stores/auth';
import { storeToRefs } from 'pinia';
import { App as CapacitorApp } from '@capacitor/app';
import { supabase } from '@/lib/supabase'; // Import supabase instance

const authStore = useAuthStore();
const { loading } = storeToRefs(authStore);

onMounted(() => {
  authStore.init();

  // Listen for Deep Links (Capacitor)
  CapacitorApp.addListener('appUrlOpen', async (event: any) => {
      console.log('App opened with URL:', event.url);
      
      // Check if the URL contains authentication fragments (access_token, etc.)
      // Supabase helper usually parses the hash if we navigate to it, 
      // but since we are in a hybrid app, we might need to manually pass it.
      
      // However, usually just the browser opening the app via custom scheme 
      // is enough if the supabase client is initialized and checking the URL.
      // But purely redirecting to 'com.id.noteapp://login-callback#access_token=...' 
      // might typically need we passing that session to supabase.

      if (event.url.includes('access_token') || event.url.includes('refresh_token') || event.url.includes('code')) {
          // Extract the fragment or query
          const url = new URL(event.url);
          
          // Handle Implicit Flow (hash)
          if (event.url.includes('#')) {
              const hash = url.hash.substring(1); 
              const params = new URLSearchParams(hash);
              
              const access_token = params.get('access_token');
              const refresh_token = params.get('refresh_token');

              if (access_token && refresh_token) {
                  const { error } = await supabase.auth.setSession({
                      access_token,
                      refresh_token
                  });
                  if (error) console.error('Deep link session error:', error);
                  // No need to call authStore.init(), the onAuthStateChange listener in store will handle it
              }
          }
          
          // Handle PKCE Flow (query params)
          // Google sometimes returns code in the query string
          const code = url.searchParams.get('code');
          if (code) {
              const { error } = await supabase.auth.exchangeCodeForSession(code);
              if (error) {
                  console.error('Exchange code error:', error);
              } else {
                  console.log('Session exchanged successfully');
                  // No need to call authStore.init()
              }
          }

          // Close the in-app browser if it's open
          // We can use Browser.close() but we need to import it.
          try {
             const { Browser } = await import('@capacitor/browser');
             await Browser.close();
          } catch (e) {
             // Ignore if browser plugin handled it or wasn't used
          }
      }
  });
});
</script>

<template>
  <div v-if="loading" class="fixed inset-0 z-[9999] flex items-center justify-center bg-[#F8F9FB]">
     <div class="animate-spin rounded-full h-10 w-10 border-b-2 border-[#4C6FFF]"></div>
  </div>
  <RouterView v-else />
</template>

<style scoped>
header {
  line-height: 1.5; 
  max-height: 100vh;
}

.logo {
  display: block;
  margin: 0 auto 2rem;
}

nav {
  width: 100%;
  font-size: 12px;
  text-align: center;
  margin-top: 2rem;
}

nav a.router-link-exact-active {
  color: var(--color-text);
}

nav a.router-link-exact-active:hover {
  background-color: transparent;
}

nav a {
  display: inline-block;
  padding: 0 1rem;
  border-left: 1px solid var(--color-border);
}

nav a:first-of-type {
  border: 0;
}

@media (min-width: 1024px) {
  header {
    display: flex;
    place-items: center;
    padding-right: calc(var(--section-gap) / 2);
  }

  .logo {
    margin: 0 2rem 0 0;
  }

  header .wrapper {
    display: flex;
    place-items: flex-start;
    flex-wrap: wrap;
  }

  nav {
    text-align: left;
    margin-left: -1rem;
    font-size: 1rem;

    padding: 1rem 0;
    margin-top: 1rem;
  }
}
</style>
