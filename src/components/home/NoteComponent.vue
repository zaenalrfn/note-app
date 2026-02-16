<script setup lang="ts">
// import { defineProps, defineEmits } from 'vue'; // Macros are auto-imported

const props = defineProps({
    note: {
        type: Object,
        required: true
    }
});

const emit = defineEmits(['edit', 'delete']);

import DOMPurify from 'dompurify';
import { computed } from 'vue';

const sanitizedContent = computed(() => {
    return DOMPurify.sanitize(props.note.content);
});
</script>

<template>
    <div class="relative group bg-[var(--color-surface)] rounded-[20px] p-5 shadow-[0_10px_30px_rgba(0,0,0,0.04)] dark:shadow-none dark:border dark:border-[var(--color-card-border)] hover:shadow-[0_15px_35px_rgba(76,111,255,0.08)] hover:-translate-y-1 transition-all duration-300 h-full flex flex-col justify-between overflow-hidden cursor-pointer" @click="emit('edit', note)">
        <div>
            <div class="flex justify-between items-start mb-2">
                 <h1 class="text-lg font-bold text-[var(--color-text-primary)] leading-tight tracking-tight pr-8">{{ note.title }}</h1>
                 <!-- Optional Tag Badge Placeholder -->
                 <!-- <span class="bg-gray-100 text-gray-500 text-[10px] px-2 py-0.5 rounded-full font-medium">Work</span> -->
            </div>
            <div class="text-sm text-[var(--color-text-secondary)] line-clamp-3 font-light leading-relaxed mb-4" v-html="sanitizedContent"></div>
        </div>
        
        <div class="flex justify-between items-center text-xs text-[var(--color-text-secondary)] font-medium opacity-60">
            <span>Just now</span> <!-- Placeholder date -->
        </div>

        <div class="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity bg-[var(--color-surface)]/90 p-1.5 rounded-xl backdrop-blur-sm shadow-sm z-10 border border-[var(--color-border)]">
            <button @click.stop="emit('edit', note)" class="p-1.5 bg-blue-50 dark:bg-blue-900/20 text-[var(--color-primary)] rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-4 h-4">
                    <path stroke-linecap="round" stroke-linejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
                </svg>
            </button>
            <button @click.stop="emit('delete', note)" class="p-1.5 bg-red-50 dark:bg-red-900/20 text-red-500 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-4 h-4">
                    <path stroke-linecap="round" stroke-linejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                </svg>
            </button>
        </div>
    </div>
</template>