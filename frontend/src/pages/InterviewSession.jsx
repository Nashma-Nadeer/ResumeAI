import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  ArrowRight,
  Clock3,
  MessageSquare,
  Send,
  CheckCircle2,
  Bot
} from "lucide-react";

import "./InterviewSession.css";

export default function InterviewSession() {
  const location = useLocation();
  const navigate = useNavigate();

  // Interview settings received from setup page
  const settings = location.state?.interviewSettings || {
    jobRole: "Data Scientist",
    experienceLevel: "Fresher",
    interviewType: "Mixed",
    difficulty: "Medium",
    duration: "15 minutes"
  };

  // States
  const [questions, setQuestions] = useState([]);
  const [questionIndex, setQuestionIndex] = useState(0);

  const [answer, setAnswer] = useState("");
  const [answers, setAnswers] = useState([]);

  const [showFeedback, setShowFeedback] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ----------------------------------
  // 1. Generate Questions Using Gemini
  // ----------------------------------

  useEffect(() => {
    const generateQuestions = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          "http://127.0.0.1:8000/generate-interview-questions",
          {
            method: "POST",

            headers: {
              "Content-Type": "application/json"
            },

            body: JSON.stringify(settings)
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.detail || "Failed to generate interview questions"
          );
        }

        if (!Array.isArray(data.questions) || data.questions.length === 0) {
          throw new Error("Gemini did not generate any questions.");
        }

        setQuestions(data.questions);

      } catch (err) {
        setError(err.message);

      } finally {
        setLoading(false);
      }
    };

    generateQuestions();

  }, []);

  // ----------------------------------
  // 2. Submit Candidate Answer
  // ----------------------------------

  const submitAnswer = () => {
    if (!answer.trim()) {
      return;
    }

    setAnswers((currentAnswers) => [
      ...currentAnswers,
      answer.trim()
    ]);

    setAnswer("");
    setShowFeedback(true);
  };

  // ----------------------------------
  // 3. Next Question / AI Evaluation
  // ----------------------------------

  const nextQuestion = async () => {

    // Move to the next question
    if (questionIndex < questions.length - 1) {

      setQuestionIndex((currentIndex) => currentIndex + 1);

      setShowFeedback(false);

      return;
    }

    // All questions completed
    // Start Gemini answer evaluation

    try {
      setLoading(true);
      setError("");

      const finalAnswers = [...answers];

      const response = await fetch(
        "http://127.0.0.1:8000/evaluate-interview",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json"
          },

          body: JSON.stringify({
            jobRole: settings.jobRole,
            experienceLevel: settings.experienceLevel,
            questions: questions,
            answers: finalAnswers
          })
        }
      );

      const evaluation = await response.json();

      if (!response.ok) {
        throw new Error(
          evaluation.detail || "AI evaluation failed"
        );
      }

      // Navigate to AI results page

      navigate("/mock-interview/results", {
        state: {
          settings: settings,
          questions: questions,
          answers: finalAnswers,
          evaluation: evaluation
        }
      });

    } catch (err) {
      setError(err.message);

    } finally {
      setLoading(false);
    }
  };

  // ----------------------------------
  // 4. Loading Screen
  // ----------------------------------

  if (loading) {
    return (
      <div className="interview-session-page">

        <div className="session-heading">

          <span className="session-eyebrow">
            AI MOCK INTERVIEW
          </span>

          <h1>
            Preparing Your Interview...
          </h1>

          <p>
            Gemini AI is processing your request.
            Please wait.
          </p>

        </div>

      </div>
    );
  }

  // ----------------------------------
  // 5. Error Screen
  // ----------------------------------

  if (error) {
    return (
      <div className="interview-session-page">

        <div className="session-heading">

          <h1>
            Something went wrong
          </h1>

          <p>
            {error}
          </p>

          <button
            onClick={() => navigate("/mock-interview")}
          >
            Back to Interview Setup
          </button>

        </div>

      </div>
    );
  }

  // ----------------------------------
  // 6. No Questions Screen
  // ----------------------------------

  if (questions.length === 0) {
    return (
      <div className="interview-session-page">

        <div className="session-heading">

          <h1>No Questions Available</h1>

          <p>
            Please try starting another interview.
          </p>

          <button
            onClick={() => navigate("/mock-interview")}
          >
            Back to Setup
          </button>

        </div>

      </div>
    );
  }

  // Progress calculation

  const progress =
    ((questionIndex + 1) / questions.length) * 100;

  // ----------------------------------
  // 7. Main Interview Screen
  // ----------------------------------

  return (
    <main className="interview-session-page">

      {/* Top Navigation */}

      <div className="session-topbar">

        <button
          className="session-back"
          onClick={() => navigate("/mock-interview")}
        >
          <ArrowLeft size={17} />
          Back to setup
        </button>

        <div className="session-role">
          {settings.jobRole} Interview
        </div>

        <div className="session-duration">
          <Clock3 size={16} />
          {settings.duration}
        </div>

      </div>

      <section className="session-content">

        {/* Interview Heading */}

        <div className="session-heading">

          <span className="session-eyebrow">
            AI MOCK INTERVIEW
          </span>

          <h1>
            Your interview is in progress
          </h1>

          <p>
            Answer each question as clearly as you can.
            Take your time.
          </p>

        </div>

        {/* Progress Section */}

        <div className="session-progress-card">

          <div className="session-progress-label">

            <span>
              Question {questionIndex + 1} of {questions.length}
            </span>

            <span>
              {Math.round(progress)}% complete
            </span>

          </div>

          <div className="session-progress-track">

            <div
              className="session-progress-fill"
              style={{
                width: `${progress}%`
              }}
            />

          </div>

          <div className="session-tags">

            <span>{settings.experienceLevel}</span>

            <span>{settings.interviewType}</span>

            <span>{settings.difficulty}</span>

          </div>

        </div>

        {/* Question and Answer Section */}

        <div className="session-chat-card">

          <div className="session-question">

            <div className="session-avatar ai-avatar">
              <Bot size={22} />
            </div>

            <div className="session-bubble">

              <div className="session-speaker">
                AI Interviewer
              </div>

              <p>
                {questions[questionIndex]}
              </p>

            </div>

          </div>

          {/* Answer Input */}

          {!showFeedback ? (

            <div className="session-answer-area">

              <label htmlFor="candidate-answer">
                Your Answer
              </label>

              <textarea
                id="candidate-answer"
                value={answer}
                onChange={(event) =>
                  setAnswer(event.target.value)
                }
                placeholder="Type your answer here..."
                rows={7}
              />

              <div className="session-answer-footer">

                <span>
                  {answer.trim().length} characters
                </span>

                <button
                  onClick={submitAnswer}
                  disabled={!answer.trim()}
                >
                  Submit Answer
                  <Send size={16} />
                </button>

              </div>

            </div>

          ) : (

            // Answer Submitted

            <div className="session-submitted">

              <div className="submitted-icon">
                <CheckCircle2 size={22} />
              </div>

              <div>

                <h3>
                  Answer Submitted!
                </h3>

                <p>
                  Your response has been saved.
                  Continue to the next question.
                </p>

              </div>

              <button onClick={nextQuestion}>

                {questionIndex === questions.length - 1
                  ? "Finish Interview"
                  : "Next Question"}

                <ArrowRight size={16} />

              </button>

            </div>

          )}

        </div>

        {/* Information */}

        <div className="session-note">

          <MessageSquare size={17} />

          <span>
            Interview questions are generated by Gemini AI.
            Your answers will be evaluated automatically
            after completing the interview.
          </span>

        </div>

      </section>

    </main>
  );
}
