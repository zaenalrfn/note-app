<script setup lang="ts">
import { useAuthStore } from '@/stores/auth';
import { useRouter } from 'vue-router';
import { storeToRefs } from 'pinia';

import { useThemeStore } from '@/stores/theme';

const router = useRouter();
const authStore = useAuthStore();
const themeStore = useThemeStore();
const { user, profile } = storeToRefs(authStore);
const { isDark } = storeToRefs(themeStore);

const toggleTheme = () => {
    themeStore.toggleTheme();
};

const handleLogout = async () => {
    await authStore.logout();
    router.push('/');
};

const goBack = () => {
    router.back();
};
</script>

<template>
    <main class="min-h-screen bg-[var(--color-bg)] text-[var(--color-text-primary)] font-sans transition-colors duration-300">
        <!-- Header -->
        <div class="px-6 pt-8 pb-4 flex items-center gap-4">
            <button @click="goBack" class="p-2 -ml-2 rounded-full hover:bg-[var(--color-surface)] transition-colors text-[var(--color-text-primary)]">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-6 h-6">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
                </svg>
            </button>
            <h1 class="text-xl font-bold">Profile</h1>
        </div>

        <div class="px-6 py-8 flex flex-col items-center">
            <!-- Avatar -->
            <div class="w-28 h-28 rounded-full bg-gradient-to-br from-[#4C6FFF] to-[#6C63FF] shadow-xl shadow-blue-500/20 flex items-center justify-center text-white font-bold text-4xl overflow-hidden mb-6 border-4 border-white">
                <img 
                    v-if="profile?.avatar_url || user?.user_metadata?.picture" 
                    :src="profile?.avatar_url || user?.user_metadata?.picture" 
                    alt="User" 
                    class="w-full h-full object-cover"
                    referrerpolicy="no-referrer"
                >
                <span v-else>{{ (profile?.full_name || user?.email)?.charAt(0).toUpperCase() }}</span>
            </div>

            <!-- Info -->
            <h2 class="text-2xl font-bold text-[var(--color-text-primary)] mb-1 text-center">{{ profile?.full_name || user?.user_metadata?.full_name || 'User' }}</h2>
            <p class="text-[var(--color-text-secondary)] font-medium mb-8 text-center">{{ user?.email }}</p>

            <!-- Menu -->
            <!-- Menu -->
             <div class="w-full max-w-sm bg-[var(--color-surface)] rounded-3xl p-2 shadow-sm border border-[var(--color-card-border)] mb-8 transition-colors duration-300">
                 <!-- Appearance / Dark Mode Toggle -->
                 <div class="flex items-center gap-4 p-4 hover:bg-[var(--color-bg)] rounded-2xl transition-colors cursor-pointer group" @click="toggleTheme">
                    <div class="w-10 h-10 rounded-full bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 flex items-center justify-center transition-colors">
                        <svg v-if="isDark" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-5 h-5">
                             <path stroke-linecap="round" stroke-linejoin="round" d="M21.752 15.002A9.72 9.72 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 0 0 9.002-5.998Z" />
                        </svg>
                        <svg v-else xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-5 h-5">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-4.773-4.227-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z" />
                        </svg>
                    </div>
                    <div class="flex-1">
                        <h3 class="font-semibold text-sm text-[var(--color-text-primary)]">Appearance</h3>
                        <p class="text-xs text-[var(--color-text-secondary)]">{{ isDark ? 'Dark Mode On' : 'Light Mode On' }}</p>
                    </div>
                     <!-- Toggle Switch Visual -->
                    <div class="relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-300" :class="isDark ? 'bg-[var(--color-primary)]' : 'bg-gray-200'">
                        <span class="inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-300" :class="isDark ? 'translate-x-6' : 'translate-x-1'"></span>
                    </div>
                </div>
             </div>

            <button 
                @click="handleLogout"
                class="w-full max-w-sm py-4 rounded-2xl bg-[var(--color-surface)] border border-red-200 dark:border-red-900/30 text-red-500 font-bold text-sm hover:bg-red-50 dark:hover:bg-red-900/10 hover:shadow-lg transition-all shadow-sm"
            >
                Log Out
            </button>
        </div>
    </main>
</template>
