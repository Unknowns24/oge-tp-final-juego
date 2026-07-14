import { motion } from "framer-motion";
import styles from "./QuestionModal.module.css";

export default function QuestionModal({ question, category, onAnswer }) {
  return (
    <div className={styles.overlay} role="dialog" aria-modal="true">
      <motion.section
        className={styles.modal}
        style={{ "--category": category.color }}
        initial={{ opacity: 0, y: 28, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
      >
        <p className={styles.kicker}>{category.name}</p>
        <h2>{question.title}</h2>
        <p className={styles.context}>{question.context}</p>
        <h3>{question.question}</h3>
        <div className={styles.options}>
          {question.options.map((option) => (
            <button key={option.id} type="button" onClick={() => onAnswer(option)}>
              <span>{option.id}</span>
              {option.text}
            </button>
          ))}
        </div>
      </motion.section>
    </div>
  );
}
