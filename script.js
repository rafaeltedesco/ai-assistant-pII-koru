// Elementos do DOM
const apiKeyInput = document.getElementById('apiKey');
const modelSelect = document.getElementById('modelSelect');
const questionInput = document.getElementById('questionInput');
const askButton = document.getElementById('askButton');
const responseSection = document.getElementById('responseSection');
const responseContent = document.getElementById('responseContent');
const loading = document.getElementById('loading');
const errorMessage = document.getElementById('errorMessage');

// Função para mostrar/esconder elementos
function showElement(element) {
    element.style.display = 'block';
}

function hideElement(element) {
    element.style.display = 'none';
}

// Função para mostrar erro
function showError(message) {
    errorMessage.textContent = message;
    showElement(errorMessage);
    // Esconder erro automaticamente após 5 segundos
    setTimeout(() => {
        hideElement(errorMessage);
    }, 5000);
}

// Função para limpar estados anteriores
function clearPreviousStates() {
    hideElement(responseSection);
    hideElement(errorMessage);
    hideElement(loading);
}

// Função para validar entrada
function validateInput() {
    const apiKey = apiKeyInput.value.trim();
    const question = questionInput.value.trim();

    if (!apiKey) {
        showError('Por favor, insira sua API Key da OpenAI');
        return false;
    }

    if (!question) {
        showError('Por favor, digite uma pergunta');
        return false;
    }

    return true;
}

// Função para fazer requisição à OpenAI
async function askOpenAI(question, apiKey) {
    const url = 'https://api.openai.com/v1/chat/completions';

    const selectedModel = modelSelect.value;

    const requestBody = {
        model: selectedModel,
        messages: [
            {
                role: 'system',
                content: 'Você é um assistente útil e responde de forma clara e concisa em português.'
            },
            {
                role: 'user',
                content: question
            }
        ],
        max_tokens: 500,
        temperature: 0.7
    };

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify(requestBody)
        });

        if (!response.ok) {
            if (response.status === 401) {
                throw new Error('API Key inválida ou sem permissão');
            } else if (response.status === 429) {
                throw new Error('Muitas requisições. Tente novamente em alguns minutos');
            } else {
                throw new Error(`Erro na API: ${response.status}`);
            }
        }

        const data = await response.json();

        if (data.choices && data.choices.length > 0) {
            return data.choices[0].message.content;
        } else {
            throw new Error('Resposta vazia da API');
        }

    } catch (error) {
        console.error('Erro ao chamar OpenAI:', error);
        throw error;
    }
}

// Função principal para processar pergunta
async function handleQuestion() {
    // Limpar estados anteriores
    clearPreviousStates();

    // Validar entrada
    if (!validateInput()) {
        return;
    }

    // Mostrar loading
    showElement(loading);
    askButton.disabled = true;
    askButton.textContent = 'Processando...';

    try {
        const question = questionInput.value.trim();
        const apiKey = apiKeyInput.value.trim();

        // Fazer requisição
        const response = await askOpenAI(question, apiKey);

        // Mostrar resposta
        responseContent.textContent = response;
        showElement(responseSection);

    } catch (error) {
        showError(error.message);
    } finally {
        // Esconder loading e reativar botão
        hideElement(loading);
        askButton.disabled = false;
        askButton.textContent = 'Perguntar';
    }
}

// Event listeners
askButton.addEventListener('click', handleQuestion);

// Permitir envio com Enter (Ctrl+Enter no textarea)
questionInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.ctrlKey) {
        e.preventDefault();
        handleQuestion();
    }
});
