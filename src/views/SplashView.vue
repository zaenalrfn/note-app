<script setup lang="ts">
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();

const counterSplash = () => {
    setTimeout(() => {
       router.push('/home');
    }, 3000);
}

onMounted(() => {
    counterSplash();
})
</script>

<template>
    <div class="bg-gradient-to-br from-[#F8F9FB] to-[#E3E8F5] w-full h-screen flex flex-col items-center justify-center relative overflow-hidden">
        <!-- Decoration Circles -->
        <div class="absolute top-[-10%] left-[-10%] w-[300px] h-[300px] bg-[#4C6FFF]/5 rounded-full blur-3xl"></div>
        <div class="absolute bottom-[-10%] right-[-10%] w-[300px] h-[300px] bg-[#4C6FFF]/10 rounded-full blur-3xl"></div>

        <div class="w-full flex flex-col items-center justify-center z-10 animate-fade-in-up">
            <div class="bg-white/80 backdrop-blur-md rounded-3xl p-6 shadow-[0_10px_40px_rgba(76,111,255,0.15)] mb-6 flex items-center justify-center">
                <!-- Simple Line Icon Notebook -->
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-12 h-12 text-[var(--color-primary)]">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" />
                </svg>
            </div>
            <div class="text-center">
                <h1 class="text-4xl font-bold mb-2 tracking-tight text-[#1C1C1E]">Notely</h1>
                <h3 class="text-lg font-medium text-[#8E8E93] tracking-wide">Capture your thoughts.</h3>
            </div>
        </div>
    </div>
</template>

<style scoped>
@keyframes fadeInUp {
    from {
        opacity: 0;
        transform: translateY(20px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}

.animate-fade-in-up {
    animation: fadeInUp 1s ease-out forwards;
}
</style>