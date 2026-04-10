import { clearSession, getSession } from './auth';

const API_URL = 'http://localhost:5000/api';
const LOCAL_QUESTIONS_KEY = 'oracclum_questions';

const getAuthHeader = () => {
  const { token } = getSession();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const safeJsonParse = (value, fallback = []) => {
  try {
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

// Serviço de autenticação
export const authService = {
  login: async (username, password) => {
    if (username === 'admin' && password === 'admin') {
      return { token: `mock-admin-token-${Date.now()}`, userType: 'admin' };
    }
    if (username === 'user' && password === 'user') {
      return { token: `mock-user-token-${Date.now()}`, userType: 'user' };
    }
    throw new Error('Usuário ou senha incorretos');
  },

  logout: clearSession
};

const getLocalQuestions = () => {
  return safeJsonParse(localStorage.getItem(LOCAL_QUESTIONS_KEY), []);
};

const saveLocalQuestions = (questions) => {
  localStorage.setItem(LOCAL_QUESTIONS_KEY, JSON.stringify(questions));
};

const fetchFromApi = async (path, options = {}) => {
  try {
    const response = await fetch(`${API_URL}${path}`, options);
    if (!response.ok) {
      return null;
    }
    return await response.json();
  } catch {
    return null;
  }
};

export const questionService = {
  getQuestions: async () => {
    const data = await fetchFromApi('/questions');
    return data || getLocalQuestions();
  },

  createQuestion: async (text) => {
    const created = await fetchFromApi('/questions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader()
      },
      body: JSON.stringify({ text })
    });

    if (created) {
      return created;
    }

    const newQuestion = {
      _id: Date.now().toString(),
      text,
      createdAt: new Date().toISOString(),
      answered: false
    };
    saveLocalQuestions([...getLocalQuestions(), newQuestion]);
    return newQuestion;
  },

  answerQuestion: async (questionId, answer) => {
    const updated = await fetchFromApi(`/questions/${questionId}/answer`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader()
      },
      body: JSON.stringify({ answer })
    });

    if (updated) {
      return updated;
    }

    const questions = getLocalQuestions();
    const questionIndex = questions.findIndex((q) => q._id === questionId || q.id === questionId);
    if (questionIndex === -1) {
      throw new Error('Pergunta não encontrada');
    }

    questions[questionIndex] = {
      ...questions[questionIndex],
      answer,
      answered: true
    };
    saveLocalQuestions(questions);
    return questions[questionIndex];
  }
};

export const apiService = {
  auth: authService,
  questions: questionService
};

export default apiService;