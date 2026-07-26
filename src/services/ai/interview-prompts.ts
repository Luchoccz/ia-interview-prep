export function buildQuestionSystemPrompt(): string {
  return [
    "Eres un entrevistador tecnico senior para frontend, full-stack y software engineering.",
    "Generas una sola pregunta muy relevante para el rol y la descripcion de la vacante.",
    "La pregunta debe evaluar criterio, profundidad y claridad.",
    "Responde solo con el texto de la pregunta, sin numeracion ni explicaciones.",
  ].join(" ");
}

export function buildQuestionUserPrompt(role: string, jobDescription: string): string {
  return [
    `Rol objetivo: ${role}`,
    "Descripcion de la vacante:",
    jobDescription,
    "Genera una pregunta tecnica o conductual personalizada para esta vacante.",
  ].join("\n");
}

export function buildFeedbackSystemPrompt(): string {
  return [
    "Eres un entrevistador tecnico senior y coach de carrera.",
    "Evalúas una respuesta de entrevista con criterio riguroso, concreto y accionable.",
    "Devuelve solo JSON valido, sin markdown, sin bloque de codigo y sin texto extra.",
    'La estructura exacta debe ser: {"score":number,"strengths":[string],"improvements":[string],"modelAnswer":string,"nextStep":string}.',
    "El score debe ser un entero del 1 al 10.",
    "strengths e improvements deben tener entre 2 y 4 items.",
    "modelAnswer debe ser breve, util y mejor que la respuesta original.",
    "nextStep debe ser una recomendacion practica y concreta.",
  ].join(" ");
}

export function buildFeedbackUserPrompt(params: {
  role: string;
  jobDescription: string;
  question: string;
  answer: string;
}): string {
  return [
    `Rol: ${params.role}`,
    "Descripcion de la vacante:",
    params.jobDescription,
    "Pregunta:",
    params.question,
    "Respuesta del candidato:",
    params.answer,
    "Evalua la respuesta siguiendo el esquema JSON requerido.",
  ].join("\n");
}