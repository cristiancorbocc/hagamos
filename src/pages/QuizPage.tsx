import './QuizPage.css';
import { useState } from 'react';
import { PageHeading } from '../components/PageHeading';
import { IdeasTabs } from '../components/IdeasTabs';
import { SITE_URL } from '../config/site';
import { QUESTIONS, QUIZ_PATH, quizResult, resultById, type Answers, type QuizResult } from '../domain/quiz';
import { PLACES } from '../places/places';
import { placeImage, placePath } from '../places/paths';
import { Link } from '../router';
import { PlanThumb } from '../components/PlanThumb';

function shareUrl(r: QuizResult, source: string) {
  const u = new URL(`${SITE_URL}${QUIZ_PATH}`);
  u.searchParams.set('r', r.id);
  u.searchParams.set('utm_source', source);
  u.searchParams.set('utm_medium', 'share');
  u.searchParams.set('utm_campaign', 'test');
  return u.toString();
}

/** /que-plan-va-con-vos: cuatro preguntas → un plan concreto, para compartir. Las respuestas no se guardan. */
export function QuizPage() {
  const [answers, setAnswers] = useState<Answers>({});
  // Si alguien abre el link de un resultado (?r=parques), lo ve directo, con la invitación a hacer el test.
  const [result, setResult] = useState<QuizResult | null>(() => (typeof window === 'undefined' ? null : resultById(new URLSearchParams(window.location.search).get('r'))));
  const [shared, setShared] = useState(() => result !== null);

  const step = QUESTIONS.findIndex((q) => !answers[q.id]);
  const q = step >= 0 ? QUESTIONS[step] : null;

  const answer = (id: string) => {
    const next = { ...answers, [q!.id]: id };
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
      <p className="lead lead--small">Cuatro preguntas y te decimos tu plan ideal en la ciudad, con lugares reales. Tus respuestas no se guardan.</p>
      {q && (
        <fieldset className="quiz-q">
          <legend className="section-title">
            {q.text} <span className="section-count">{step + 1} de {QUESTIONS.length}</span>
          </legend>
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
      )}
      {step > 0 && (
        <p>
          <button type="button" className="btn btn--chip" onClick={restart}>
            Empezar de nuevo
          </button>
        </p>
      )}
    </div>
  );
}
