import { createFileRoute } from '@tanstack/react-router';
import { TrainingPlan } from '@/components/training-plan';
export const Route = createFileRoute('/schedule')({
  head:()=>({meta:[{title:'Workout Days — FitFlow'},{name:'description',content:'Plan your weekly workout days, morning and evening sessions and reminders.'},{property:'og:title',content:'Workout Days — FitFlow'},{property:'og:description',content:'Plan your weekly workout days, morning and evening sessions and reminders.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
  component:TrainingPlan,
});
