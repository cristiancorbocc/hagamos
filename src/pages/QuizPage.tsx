import './QuizPage.css';
import { useEffect, useRef, useState } from 'react';
import { PageHeading } from '../components/PageHeading';
import { IdeasTabs } from '../components/IdeasTabs';
import { SITE_URL } from '../config/site';
import { QUESTIONS, QUIZ_PATH, RESULTS, quizResult, resultById, type Answers, type QuizResult } from '../domain/quiz';
import { PLACES } from '../places/places';
import { placeImage, placePath } from '../places/paths';
import { Link, useEstadoDeLaDireccion } from '../router';
import { PlanThumb } from '../components/PlanThumb';

function shareUrl(r: QuizResult, source: string) {
  const u = new URL(`${SITE_URL}${QUIZ_PATH}`);
  u.searchParams.set('r', r.id);
  u.searchParams.set('utm_source', source);
  u.searchParams.set('utm_medium', 'share');
  u.searchParams.set('utm_campaign', 'test');
  return u.toString();
}

const enElTest = () => typeof window !== 'undefined' && window.location.pathname === QUIZ_PATH;
const resultadoDe = (search: string): QuizResult | null => resultById(new URLSearchParams(search).get('r'));

/** /que-plan-va-con-vos: cuatro preguntas → un plan concreto, para compartir. Las respuestas no se guardan. */
export function QuizPage() {
  const [answers, setAnswers] = useState<Answers>({});
  // Si alguien abre el link de un resultado (?r=parques), lo ve directo, con la invitación a hacer el test. Al hidratar
  // arranca como el HTML pre-armado (las preguntas) y, ya montada la página, muestra el del link (PRO-06).
  const [result, setResult] = useEstadoDeLaDireccion(resultadoDe, enElTest);
  const [shared, setShared] = useEstadoDeLaDireccion((s) => resultadoDe(s) !== null, enElTest);

  const step = QUESTIONS.findIndex((q) => !answers[q.id]);
  const q = step >= 0 ? QUESTIONS[step] : null;
  // Al pasar de pregunta, el foco va a la nueva (se anuncia en lectores de pantalla); no al abrir la página.
  const preguntaRef = useRef<HTMLDivElement>(null);
  const movido = useRef(false);
  useEffect(() => {
    if (movido.current) preguntaRef.current?.focus({ preventScroll: false });
  }, [step]);
  /** Volver a la pregunta `i`: se borran esa respuesta y las siguientes. */
  const volverA = (i: number) => {
    movido.current = true;
    setAnswers(Object.fromEntries(QUESTIONS.slice(0, i).map((x) => [x.id, answers[x.id]!])));
  };

  const answer = (id: string) => {
    const next = { ...answers, [q!.id]: id };
    movido.current = true;
    setAnswers(next);
    if (QUESTIONS.every((x) => next[x.id])) {
      const r = quizResult(next);
      setResult(r);
      window.history.replaceState(window.history.state, '', `${QUIZ_PATH}?r=${r.id}`);
    }
  };
  const restart = () => {
    setAnswers({});
    setResult(null);
    setShared(false);
    window.history.replaceState(window.history.state, '', QUIZ_PATH);
  };

  if (result) {
    const places = result.places.map((id) => PLACES.find((p) => p.id === id)).filter((p) => p !== undefined);
    const text = `Me salió “${result.title}” en el test de Che, hagamos. ¿Y a vos? ${shareUrl(result, 'whatsapp')}`;
    return (
      <div className="places quiz">
        <IdeasTabs />
        <p className="eyebrow">{shared ? 'A alguien le salió' : 'Tu plan es'}</p>
        <PageHeading title={result.title} />
        <p className="lead lead--small">{result.text}</p>
        <ul className="city-list">
          {places.map((p) => (
            <li key={p.id}>
              <Link to={placePath(p.id)} className="city-item" data-ev="quiz" data-ev-type="place" data-ev-id={p.id} data-ev-label={result.id}>
                <PlanThumb id={p.id} clave={p.kind} own={placeImage(p)} />
                <span className="city-when">{p.kind}</span>
                <span className="city-title">{p.name}</span>
                <span className="city-where">{p.barrio}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="hero-more">
          <Link to={result.next.to} className="btn btn--primary" data-ev="quiz" data-ev-type="next" data-ev-label={result.id}>
            {result.next.label}
          </Link>
        </p>
        <p className="hero-more">
          <a
            className="btn btn--secondary"
            href={`https://wa.me/?text=${encodeURIComponent(text)}`}
            target="_blank"
            rel="noopener noreferrer"
            data-ev="share"
            data-ev-type="quiz"
            data-ev-id={result.id}
            data-ev-label="whatsapp"
          >
            Compartir mi resultado<span className="visually-hidden"> por WhatsApp (se abre en otra pestaña)</span>
          </a>{' '}
          <button type="button" className="btn btn--secondary" onClick={restart}>
            {shared ? 'Hacer el test' : 'Hacerlo de nuevo'}
          </button>
        </p>
      </div>
    );
  }

  return (
    <div className="places quiz">
      <IdeasTabs />
      <PageHeading title="¿Qué plan de Buenos Aires va con vos?" />
      <p className="lead lead--small">{QUESTIONS.length === 4 ? 'Cuatro' : QUESTIONS.length} preguntas y te decimos tu plan ideal en la ciudad, con lugares reales. Tus respuestas no se guardan.</p>
      {q && (
        <>
          {/* Progreso (dueño, 08/12/2026: "no queda claro que son varias preguntas"): un tramo por pregunta, las
              respondidas llenas; abajo, lo que ya elegiste, para volver a cualquier pregunta con un toque. */}
          <div className="quiz-progress">
            <p className="quiz-step" aria-live="polite">
              Pregunta {step + 1} de {QUESTIONS.length}
            </p>
            <ol className="quiz-bar" aria-hidden="true">
              {QUESTIONS.map((x, i) => (
                <li key={x.id} className={i < step ? 'is-done' : i === step ? 'is-current' : undefined} />
              ))}
            </ol>
            {step > 0 && (
              <ul className="quiz-answers" aria-label="Lo que ya elegiste">
                {QUESTIONS.slice(0, step).map((x, i) => (
                  <li key={x.id}>
                    <button type="button" className="btn btn--chip" aria-pressed="true" onClick={() => volverA(i)}>
                      {x.options.find((o) => o.id === answers[x.id])?.label}
                      <span className="visually-hidden">: cambiar respuesta a “{x.text}”</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div key={q.id} ref={preguntaRef} tabIndex={-1} className="quiz-card">
        <fieldset className="quiz-q">
          <legend className="section-title">{q.text}</legend>
          <div className="who-options">
            {q.options.map((o) => (
              <button key={o.id} type="button" className="who-option" onClick={() => answer(o.id)} data-ev="quiz" data-ev-type="answer" data-ev-label={`${q.id}:${o.id}`}>
                <span className="who-text">
                  <span className="who-title">{o.label}</span>
                </span>
              </button>
            ))}
          </div>
        </fieldset>
          </div>
        </>
      )}
      {step > 0 && (
        <p className="quiz-nav">
          <button type="button" className="btn btn--secondary btn--small" onClick={() => volverA(step - 1)}>
            ← Anterior
          </button>
          <button type="button" className="btn btn--quiet btn--small" onClick={restart}>
            Empezar de nuevo
          </button>
        </p>
      )}
      {step === 0 && (
        <section aria-labelledby="quiz-posibles">
          <h2 id="quiz-posibles" className="section-title">
            Los {RESULTS.length} planes que puede salirte
          </h2>
          <ul>
            {RESULTS.map((r) => (
              <li key={r.id}>
                <strong>{r.title}:</strong> {r.text}
              </li>
            ))}
          </ul>
          <p>
            ¿Preferís buscar directo? Mirá <Link to="/agenda/hoy">qué hacer hoy en Buenos Aires</Link>, <Link to="/agenda/este-finde">los planes de este finde</Link> o <Link to="/arma-tu-salida">armá tu salida</Link>.
          </p>
        </section>
      )}
    </div>
  );
}
