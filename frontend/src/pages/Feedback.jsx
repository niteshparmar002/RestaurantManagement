import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { getFeedbackQuestions, submitFeedback } from '../services/api';
import toast from 'react-hot-toast';
import { FiCheck, FiThumbsUp, FiThumbsDown } from 'react-icons/fi';

export default function Feedback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const orderId = searchParams.get('order');

  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    getFeedbackQuestions()
      .then((res) => setQuestions(res.data.results || res.data || []))
      .catch(() => toast.error('Failed to load feedback form'))
      .finally(() => setLoading(false));
  }, []);

  const handleAnswer = (questionId, answer) => {
    setAnswers({ ...answers, [questionId]: answer });
  };

  const handleSubmit = async () => {
    if (Object.keys(answers).length === 0) {
      toast.error('Please answer at least one question');
      return;
    }
    setSubmitting(true);
    try {
      const data = {
        order_id: orderId ? parseInt(orderId) : null,
        answers: Object.entries(answers).map(([qId, ans]) => ({
          question_id: parseInt(qId),
          answer: ans,
        })),
      };
      await submitFeedback(data);
      setSubmitted(true);
      toast.success('Thank you for your feedback!');
    } catch {
      toast.error('Failed to submit feedback');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gray-50/50 flex items-center justify-center">
        <div className="bg-white rounded-3xl shadow-xl p-12 text-center max-w-md animate-fade-in border border-gray-100">
          <div className="w-20 h-20 bg-gradient-to-br from-primary/20 to-emerald-50 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <FiCheck className="w-10 h-10 text-primary" />
          </div>
          <h2 className="text-2xl font-display font-bold text-dark mb-2">Thank You!</h2>
          <p className="text-gray-400 mb-8">Your feedback helps us improve our service.</p>
          <button onClick={() => navigate('/orders')}
            className="bg-gradient-to-r from-primary to-primary-dark text-white px-7 py-3 rounded-xl font-semibold hover:shadow-lg hover:shadow-primary/25 transition-all">
            Back to Orders
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50/50 pt-10">
        <div className="max-w-2xl mx-auto px-4 space-y-4">
          {Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton h-20 rounded-2xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/50">
      <div className="relative bg-dark py-16 text-center overflow-hidden">
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-primary/10 rounded-full blur-[100px]" />
        <div className="relative z-10">
          <span className="text-primary font-semibold text-sm uppercase tracking-widest mb-3 block">Your Opinion Matters</span>
          <h1 className="text-4xl font-display font-bold text-white">Customer Feedback</h1>
          {orderId && <p className="text-gray-400 mt-2">For Order #{orderId}</p>}
          <div className="w-16 h-1 bg-gradient-to-r from-primary to-secondary rounded-full mx-auto mt-5" />
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-10">
        {questions.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
            <p className="text-gray-400 font-medium">No feedback questions available at the moment.</p>
          </div>
        ) : (
          <div className="space-y-5">
            {questions.map((q, idx) => (
              <div key={q.id} className="bg-white rounded-2xl p-7 border border-gray-100 animate-fade-in">
                <div className="flex items-start gap-3 mb-5">
                  <span className="w-8 h-8 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0 text-primary font-bold text-sm">
                    {idx + 1}
                  </span>
                  <p className="font-medium text-dark text-lg leading-snug">{q.question}</p>
                </div>
                <div className="flex gap-4 ml-11">
                  <button
                    onClick={() => handleAnswer(q.id, 'satisfactory')}
                    className={`flex-1 flex items-center justify-center gap-2 py-4 rounded-xl font-semibold text-sm transition-all ${
                      answers[q.id] === 'satisfactory'
                        ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/25'
                        : 'bg-gray-50 text-gray-600 hover:bg-emerald-50 hover:text-emerald-600 border border-gray-200 hover:border-emerald-300'
                    }`}
                  >
                    <FiThumbsUp className="w-4 h-4" /> Satisfactory
                  </button>
                  <button
                    onClick={() => handleAnswer(q.id, 'unsatisfactory')}
                    className={`flex-1 flex items-center justify-center gap-2 py-4 rounded-xl font-semibold text-sm transition-all ${
                      answers[q.id] === 'unsatisfactory'
                        ? 'bg-red-500 text-white shadow-lg shadow-red-500/25'
                        : 'bg-gray-50 text-gray-600 hover:bg-red-50 hover:text-red-600 border border-gray-200 hover:border-red-300'
                    }`}
                  >
                    <FiThumbsDown className="w-4 h-4" /> Unsatisfactory
                  </button>
                </div>
              </div>
            ))}

            <button
              onClick={handleSubmit}
              disabled={submitting || Object.keys(answers).length === 0}
              className="w-full bg-gradient-to-r from-primary to-primary-dark text-white py-4 rounded-2xl font-semibold text-lg transition-all hover:shadow-xl hover:shadow-primary/25 disabled:opacity-50 btn-glow"
            >
              {submitting ? 'Submitting...' : 'Submit Feedback'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
