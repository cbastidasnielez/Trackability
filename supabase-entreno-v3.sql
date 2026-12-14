-- Log de entrenamientos · tercera parte (etapa 2: piernas y espalda).
-- Pégalo en Supabase → SQL Editor → Run. Se puede ejecutar más de una vez.
--
-- Las repeticiones de la última serie, para la doble progresión: cuando
-- llega al tope del rango, la web le dice que toca subir peso.
alter table public.pesos_entreno
  add column if not exists reps smallint;

alter table public.pesos_entreno drop constraint if exists pesos_entreno_reps_check;
alter table public.pesos_entreno add constraint pesos_entreno_reps_check check (reps is null or reps between 0 and 100);
