import styles from './not-found.module.css';

export default function NotFound() {
  return (
    <div className={styles.page}>
      <title>Page not found — Neil Gandhi</title>
      <meta name="description" content="This page doesn't exist on neilg.ca." />
      <main>
        <svg className="code" viewBox="0 0 340 160" role="img" aria-label="404" xmlns="http://www.w3.org/2000/svg">
          <g fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="square">
            <path d="M72 6 L16 102 H90 M72 6 V154 M60 154 H84" />
            <path d="M170 4 C192 4 200 42 200 80 C200 118 192 156 170 156 C148 156 140 118 140 80 C140 42 148 4 170 4 Z" />
            <path d="M292 6 L236 102 H310 M292 6 V154 M280 154 H304" />
          </g>
        </svg>
        <p className="msg">This page doesn't exist</p>
        <a className="home" href="/">Back home</a>
      </main>
    </div>
  );
}
