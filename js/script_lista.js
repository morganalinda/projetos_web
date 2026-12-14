document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('shopping-form');
  const itemInput = document.getElementById('item-name');
  const categorySelect = document.getElementById('item-category');

  // Dicionário de palavras-chave para o sensor de categoria
  const categoryKeywords = {
    limpeza: [
      'detergente', 'sabao', 'sabão', 'agua sanitaria', 'água sanitária',
      'candida', 'cândida', 'esponja', 'bucha', 'amaciante', 'desinfetante',
      'limpa vidro', 'limpa-vidro', 'pano', 'saco de lixo', 'lixo', 'lustra moveis',
      'lustra móveis', 'alcool', 'álcool', 'sabonete', 'shampoo', 'condicionador',
      'papel higienico', 'papel higiênico', 'pasta de dente', 'creme dental'
    ],
    frutas: [
      'maca', 'maçã', 'banana', 'morango', 'uva', 'laranja', 'abacaxi',
      'melancia', 'melao', 'melão', 'pera', 'pêra', 'kiwi', 'manga', 'limao',
      'limão', 'alface', 'tomate', 'batata', 'cenoura', 'cebola', 'alho',
      'brocolis', 'brócolis', 'pepino', 'abacate', 'mamao', 'mamão', 'goiaba'
    ],
    mercearia: [
      'arroz', 'feijao', 'feijão', 'macarrao', 'macarrão', 'oleo', 'óleo',
      'azeite', 'sal', 'acucar', 'açúcar', 'cafe', 'café', 'cha', 'chá',
      'biscoito', 'bolacha', 'farinha', 'trigo', 'fermento', 'molho', 'extrato',
      'milho', 'ervilha', 'pao', 'pão', 'leite', 'achocolatado', 'cereal', 'aveia'
    ],
    congelados: [
      'sorvete', 'picole', 'picolé', 'pizza congelada', 'hamburguer', 'hambúrguer',
      'nuggets', 'lasanha', 'polpa', 'gelo', 'frango congelado', 'carne congelada',
      'batata frita congelada', 'pao de queijo', 'pão de queijo', 'empanado'
    ]
  };

  const categoryLabels = {
    frutas: '🍓 Frutas & Hortifruti',
    limpeza: '🫧 Limpeza',
    mercearia: '🍪 Mercearia',
    congelados: '❄️ Congelados',
    outros: '🎀 Outros'
  };

  // Normaliza texto (minúsculas e sem acentos) para melhorar a detecção
  function normalizeText(text) {
    return text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
  }

  // Detecta a categoria mais provável com base no nome do item
  function detectCategory(itemName) {
    const normalized = normalizeText(itemName);

    for (const [category, keywords] of Object.entries(categoryKeywords)) {
      const matched = keywords.some((word) => {
        const cleanWord = normalizeText(word);
        return normalized === cleanWord || normalized.includes(cleanWord);
      });

      if (matched) {
        return category;
      }
    }

    return null;
  }

  // Exibe ou atualiza o banner de erro do sensor no formulário
  function showSensorAlert(message, suggestedCategory = null) {
    let alertBox = document.getElementById('sensor-alert');

    if (!alertBox) {
      alertBox = document.createElement('div');
      alertBox.id = 'sensor-alert';
      alertBox.className = 'sensor-alert';
      alertBox.setAttribute('role', 'alert');
      form.insertAdjacentElement('afterend', alertBox);
    }

    alertBox.innerHTML = '';

    const textSpan = document.createElement('span');
    textSpan.className = 'sensor-alert-text';
    textSpan.textContent = message;
    alertBox.appendChild(textSpan);

    if (suggestedCategory) {
      const fixBtn = document.createElement('button');
      fixBtn.type = 'button';
      fixBtn.className = 'btn-sensor-fix';
      fixBtn.textContent = `Mover para ${categoryLabels[suggestedCategory]} ✓`;
      fixBtn.addEventListener('click', () => {
        categorySelect.value = suggestedCategory;
        alertBox.remove();
        form.requestSubmit();
      });
      alertBox.appendChild(fixBtn);
    }
  }

  function clearSensorAlert() {
    const alertBox = document.getElementById('sensor-alert');
    if (alertBox) {
      alertBox.remove();
    }
  }

  // Atualiza o contador de produtos de uma categoria específica
  function updateCategoryCount(category) {
    const list = document.getElementById(`list-${category}`);
    const counter = document.getElementById(`count-${category}`);

    if (list && counter) {
      const totalItems = list.querySelectorAll('li').length;
      counter.textContent = totalItems;
    }
  }

  // Cria o elemento <li> dentro da lista ordenada (<ol>) da categoria
  function addItemToList(name, category) {
    const targetList = document.getElementById(`list-${category}`);
    if (!targetList) return;

    const li = document.createElement('li');

    const row = document.createElement('div');
    row.className = 'item-row';

    const spanText = document.createElement('span');
    spanText.className = 'item-text';
    spanText.textContent = name;

    const actionsDiv = document.createElement('div');
    actionsDiv.className = 'item-actions';

    const checkBtn = document.createElement('button');
    checkBtn.type = 'button';
    checkBtn.className = 'btn-action btn-check';
    checkBtn.title = 'Marcar como comprado';
    checkBtn.textContent = '✓';

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'btn-action btn-delete';
    deleteBtn.title = 'Excluir item';
    deleteBtn.textContent = '✕';

    const togglePurchased = () => {
      li.classList.toggle('purchased');
    };

    spanText.addEventListener('click', togglePurchased);
    checkBtn.addEventListener('click', togglePurchased);

    deleteBtn.addEventListener('click', () => {
      li.remove();
      updateCategoryCount(category);
    });

    actionsDiv.appendChild(checkBtn);
    actionsDiv.appendChild(deleteBtn);

    row.appendChild(spanText);
    row.appendChild(actionsDiv);
    li.appendChild(row);

    targetList.appendChild(li);

    updateCategoryCount(category);
  }

  // Limpa aviso se o usuário alterar o campo ou a categoria manualmente
  itemInput.addEventListener('input', clearSensorAlert);
  categorySelect.addEventListener('change', clearSensorAlert);

  // Evento de envio do formulário com sensor de categoria
  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const itemName = itemInput.value.trim();
    const selectedCategory = categorySelect.value;

    if (itemName === '') return;

    const detectedCategory = detectCategory(itemName);

    // Se o sensor identificar outra categoria, bloqueia e orienta a troca
    if (detectedCategory && detectedCategory !== selectedCategory) {
      categorySelect.value = detectedCategory;
      showSensorAlert(
        `⚠ Sensor de Categoria: "${itemName}" não combina com ${categoryLabels[selectedCategory]}! Selecionei ${categoryLabels[detectedCategory]} para você — clique em adicionar novamente ou use o botão ao lado.`,
        detectedCategory
      );
      return;
    }

    clearSensorAlert();
    addItemToList(itemName, selectedCategory);

    itemInput.value = '';
    itemInput.focus();
    function showSensorAlert(message, suggestedCategory = null) {
    let alertBox = document.getElementById('sensor-alert');

    if (!alertBox) {
      alertBox = document.createElement('div');
      alertBox.id = 'sensor-alert';
      alertBox.className = 'sensor-alert';
      alertBox.setAttribute('role', 'alert');
      form.insertAdjacentElement('afterend', alertBox);
    }

    // Reinicia a animação sempre que o aviso aparece
    alertBox.classList.remove('is-animating');
    void alertBox.offsetWidth;
    alertBox.classList.add('is-animating');

    alertBox.innerHTML = '';

    const textSpan = document.createElement('span');
    textSpan.className = 'sensor-alert-text';
    textSpan.textContent = message;
    alertBox.appendChild(textSpan);

    if (suggestedCategory) {
      const fixBtn = document.createElement('button');
      fixBtn.type = 'button';
      fixBtn.className = 'btn-sensor-fix';
      fixBtn.textContent = `Mover para ${categoryLabels[suggestedCategory]} ✓`;
      fixBtn.addEventListener('click', () => {
        categorySelect.value = suggestedCategory;
        alertBox.remove();
        form.requestSubmit();
      });
      alertBox.appendChild(fixBtn);
    }
  }


  });
});