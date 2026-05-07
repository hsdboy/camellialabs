<template>
    <div v-if="visible" class="modal-overlay" @click.self="emits('close')">
        <div class="modal">
            <div class="modal-header">
                <h3>{{ title }}</h3>
                <span @click="emits('close')">×</span>
            </div>
            <div class="modal-body">
                <slot></slot>
            </div>
        </div>
    </div>
</template>

<script setup>
const props = defineProps({
    visible: {
        type: Boolean,
        default: false
    },
    title: {
        type: String,
        default: ''
    }
})

const emits = defineEmits(['close'])
</script>

<style lang="scss" scoped>
.modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
}

.modal {
    background: #FFFBF7;
    border-radius: 16px;
    width: 480px;
    max-height: 80vh;
    overflow: hidden;
}

.modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 20px 24px;
    border-bottom: 1px solid #E8E1D5;

    h3 {
        font-family: 'Fraunces', serif;
        font-size: 20px;
        font-weight: 700;
        color: #2F2918;
    }

    span {
        cursor: pointer;
        font-size: 24px;
        color: #B8AFA2;
    }
}

.modal-body {
    padding: 20px 24px;
    max-height: 70vh;
    overflow-y: auto;
}
</style>