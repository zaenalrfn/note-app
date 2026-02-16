<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue';
import NoteComponent from '@/components/home/NoteComponent.vue';
import EditNoteModal from '@/components/home/EditNoteModal.vue';
import DeleteNoteModal from '@/components/home/DeleteNoteModal.vue';
import { useRouter } from 'vue-router';
import { useNotesStore } from '@/stores/notes';
import { useAuthStore } from '@/stores/auth';
import { storeToRefs } from 'pinia';

const router = useRouter();
const notesStore = useNotesStore();
const authStore = useAuthStore();

const greeting = computed(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
});

const { notes, loading, hasMore } = storeToRefs(notesStore);
const { user, profile } = storeToRefs(authStore);

const searchQuery = ref('');
let searchTimeout: any = null;

// Intersection Observer for Infinite Scroll
const loadMoreTrigger = ref(null);

onMounted(() => {
    // Initial Fetch
    notesStore.fetchNotes(false, searchQuery.value);

    // Setup Observer
    const observer = new IntersectionObserver((entries) => {
        const entry = entries[0];
        if (entry && entry.isIntersecting && hasMore.value && !loading.value) {
            notesStore.fetchNotes(true, searchQuery.value);
        }
    }, {
        root: null,
        threshold: 0.1
    });

    if (loadMoreTrigger.value) {
        observer.observe(loadMoreTrigger.value);
    }
    
    // Cleanup on unmount handled by Vue automatically for refs, but explicit observer disconnect good practice if component destroyed
    // For setup script, could use onUnmounted but simple reference check usually enough
});

// Watch Search (Debounced)
watch(searchQuery, (newQuery) => {
    if (searchTimeout) clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
        notesStore.fetchNotes(false, newQuery);
    }, 500); // 500ms debounce
});

// State for Modals
const isEditOpen = ref(false);
const isDeleteOpen = ref(false);
const selectedNote = ref<any>(null);

// Actions
const openEditModal = (note: any) => {
    selectedNote.value = { ...note }; 
    isEditOpen.value = true;
};

const openDeleteModal = (note: any) => {
    selectedNote.value = note;
    isDeleteOpen.value = true;
};

const handleSaveEdit = async (updatedNote: any) => {
    await notesStore.updateNote(selectedNote.value.id, updatedNote);
    isEditOpen.value = false;
    selectedNote.value = null;
    // await notesStore.fetchNotes(); // Removed redundant fetch, relying on store reactivity
};

const handleDeleteConfirm = async () => {
    await notesStore.deleteNote(selectedNote.value.id);
    isDeleteOpen.value = false;
    selectedNote.value = null;
};

const navigateToAdd = () => {
    router.push('/tambah');
};

const handleLogin = () => {
    authStore.loginWithGoogle();
};

const navigateToProfile = () => {
    router.push('/profile');
};
</script>

<template>
  <main class="min-h-screen bg-[var(--color-bg)] pb-24 font-sans text-[var(--color-text-primary)] transition-colors duration-300"> 
    
    <!-- Top Bar -->
    <div class="px-6 pt-8 pb-4 flex justify-between items-center">
        <div>
            <h1 class="text-2xl font-semibold tracking-tight text-[var(--color-text-primary)]">{{ greeting }}{{ profile?.full_name ? `, ${profile.full_name.split(' ')[0]}` : '' }}</h1>
            <p class="text-sm text-[var(--color-text-secondary)]" v-if="user">Synced as {{ user.email }}</p>
            <p class="text-sm text-[var(--color-text-secondary)]" v-else>Guest Mode (Local Only)</p>
        </div>
        
        <div v-if="user" class="relative group cursor-pointer" @click="navigateToProfile">
            <div class="w-10 h-10 rounded-full bg-gradient-to-br from-[#4C6FFF] to-[#6C63FF] shadow-lg shadow-blue-500/20 flex items-center justify-center text-white font-bold text-sm overflow-hidden">
                <img 
                    v-if="profile?.avatar_url || user?.user_metadata?.picture" 
                    :src="profile?.avatar_url || user?.user_metadata?.picture" 
                    alt="User" 
                    class="w-full h-full object-cover"
                    referrerpolicy="no-referrer"
                >
                <span v-else>{{ (profile?.full_name || user?.email)?.charAt(0).toUpperCase() }}</span>
            </div>
            <!-- Tooltip -->
             <div class="absolute right-0 top-12 bg-[var(--color-surface)] text-[var(--color-text-primary)] text-xs px-2 py-1 rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50 border border-[var(--color-border)]">
                Profile
            </div>
        </div>

        <button v-else @click="handleLogin" class="text-sm font-medium text-[var(--color-primary)] bg-blue-50 dark:bg-blue-900/20 px-4 py-2 rounded-full hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors">
            Sign In with Google
        </button>
    </div>

    <!-- Search Section -->
    <div class="px-6 mb-6">
        <div class="flex items-center gap-3 bg-[var(--color-surface)] p-3.5 rounded-full shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-[var(--color-card-border)] focus-within:shadow-[0_4px_25px_rgba(76,111,255,0.1)] transition-shadow">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-5 h-5 text-[var(--color-text-secondary)] ml-2">
                <path stroke-linecap="round" stroke-linejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
            </svg>
            <input 
                v-model="searchQuery"
                type="text" 
                placeholder="Search your notes..." 
                class="w-full bg-transparent outline-none text-[var(--color-text-primary)] placeholder-[var(--color-text-secondary)] font-medium text-sm"
            >
        </div>
    </div>



    <div class="px-6">
        <div v-if="notes.length === 0 && !loading" class="text-center py-12 text-[var(--color-text-secondary)]">
            <p v-if="searchQuery">No results found for "{{ searchQuery }}"</p>
            <p v-else>No notes yet. Tap + to create one!</p>
        </div>
        
        <!-- Using columns-2 for simple masonry -->
        <div class="columns-2 gap-4 space-y-4 mb-8">
            <div class="break-inside-avoid" v-for="note in notes" :key="note.id">
                <NoteComponent 
                    :note="note" 
                    @edit="openEditModal"
                    @delete="openDeleteModal"
                />
            </div>
        </div>

        <!-- Infinite Scroll Trigger & Loader -->
        <div ref="loadMoreTrigger" class="h-10 flex justify-center items-center py-4">
            <div v-if="loading" class="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--color-primary)]"></div>
            <p v-else-if="!hasMore && notes.length > 0" class="text-xs text-[var(--color-text-secondary)]">No more notes</p>
        </div>
    </div>

    <!-- Floating Action Button (FAB) -->
    <button 
        @click="navigateToAdd"
        class="fixed bottom-8 right-8 w-14 h-14 bg-gradient-to-br from-[#4C6FFF] to-[#6C63FF] rounded-full shadow-[0_10px_30px_rgba(76,111,255,0.4)] hover:shadow-[0_15px_40px_rgba(76,111,255,0.5)] hover:scale-105 active:scale-95 transition-all flex items-center justify-center z-40 group"
    >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor" class="w-6 h-6 text-white">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
    </button>

    <!-- Modals -->
    <EditNoteModal 
        v-if="isEditOpen"
        :isOpen="isEditOpen" 
        :note="selectedNote" 
        @close="isEditOpen = false" 
        @save="handleSaveEdit"
    />

    <DeleteNoteModal 
        v-if="isDeleteOpen"
        :isOpen="isDeleteOpen" 
        @close="isDeleteOpen = false" 
        @confirm="handleDeleteConfirm"
    />

  </main>
</template>

<style>
.no-scrollbar::-webkit-scrollbar {
    display: none;
}
.no-scrollbar {
    -ms-overflow-style: none;
    scrollbar-width: none;
}
</style>
