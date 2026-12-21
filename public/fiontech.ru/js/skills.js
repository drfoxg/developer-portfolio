/**
 * Skills Details — раскрывающийся блок описания
 */

// Данные о навыках
const skillsData = {
  html: {
    title: "HTML",
    text: "Семантическая вёрстка, доступность (a11y), SEO-оптимизация. Работаю с HTML5, формами, мета-тегами и структурированными данными (Schema.org).",
  },
  css: {
    title: "CSS",
    text: "Flexbox, Grid, адаптивная вёрстка, CSS-переменные, анимации. Использую методологию BEM и препроцессоры при необходимости.",
  },
  typescript: {
    title: "TypeScript",
    text: "Строгая типизация для надёжного кода. Интерфейсы, дженерики, декораторы. Использую в связке с Vue 3 и Node.js.",
  },
  php: {
    title: "PHP",
    text: "Основной язык backend-разработки. ООП, паттерны проектирования, PSR-стандарты. Опыт с PHP 8.x и современными возможностями языка.",
  },
  sql: {
    title: "SQL",
    text: "Проектирование БД, сложные запросы, оптимизация, индексы. Работаю с PostgreSQL и MySQL, понимаю EXPLAIN и профилирование запросов.",
  },
  wordpress: {
    title: "WordPress",
    text: "Разработка тем и плагинов, кастомные типы записей, REST API. Оптимизация производительности и безопасности.",
  },
  npm: {
    title: "npm",
    text: "Управление зависимостями, создание скриптов сборки, публикация пакетов. Работаю с package.json, lock-файлами и workspaces.",
  },
  vue: {
    title: "Vue.js",
    text: "Vue 3, Composition API, Pinia, Vue Router. Создание SPA и компонентных библиотек. Опыт с Nuxt для SSR.",
  },
  laravel: {
    title: "Laravel",
    text: "Полный цикл разработки: Eloquent ORM, миграции, очереди, события, API Resources. Тестирование с PHPUnit и Pest.",
  },
  postgresql: {
    title: "PostgreSQL",
    text: "Продвинутые возможности: JSON/JSONB, полнотекстовый поиск, оконные функции, партиционирование. Репликация и бэкапы.",
  },
  javascript: {
    title: "JavaScript",
    text: "ES6+, асинхронное программирование, работа с DOM и API браузера. Понимание event loop и оптимизации производительности.",
  },
  redis: {
    title: "Redis",
    text: "Кеширование, сессии, очереди, pub/sub. Настройка персистентности и кластеризации. Использую с Laravel и как самостоятельный инструмент.",
  },
  docker: {
    title: "Docker",
    text: "Контейнеризация приложений, docker-compose для локальной разработки. Оптимизация образов, multi-stage builds.",
  },
  cicd: {
    title: "CI/CD",
    text: "Автоматизация тестирования и деплоя. GitHub Actions, GitLab CI. Настройка пайплайнов для PHP и JS проектов.",
  },
  kubernetes: {
    title: "Kubernetes",
    text: "Оркестрация контейнеров, деплойменты, сервисы, ingress. Helm-чарты для управления конфигурацией.",
  },
  rabbitmq: {
    title: "RabbitMQ",
    text: "Асинхронная обработка задач, очереди сообщений. Настройка exchanges, routing, dead letter queues.",
  },
  "vllm": {
    title: "vLLM",
    text: "Запустил три отдельных сервиса для генерации текста, преобразования текста в векторы и ранжирования документов. Проверил ответы после перезапуска каждого сервиса.",
  },
  "nvidia-gpu": {
    title: "NVIDIA GPU",
    text: "На одной видеокарте RTX 3090 Ti разместил три модели. Проверил их работу при одновременных запросах.",
  },
  "pytorch": {
    title: "PyTorch",
    text: "Перед запуском моделей проверил, что PyTorch видит видеокарту и выполняет на ней вычисления.",
  },
  "kvm": {
    title: "KVM",
    text: "При запуске модели на виртуальной машине проверил, какие инструкции процессора доступны гостевой системе. Это помогло разобраться с ошибкой запуска.",
  },
  "ansible": {
    title: "Ansible",
    text: "Подготовил сценарий развёртывания сервисов vLLM с проверкой параметров сервера. Автоматизацию проверил на локальном имитаторе. На GPU сервисы разворачивал вручную.",
  },
  "docker-compose": {
    title: "Docker Compose",
    text: "Описал сервисы мониторинга в одном файле конфигурации.",
  },
  "gitlab-cicd": {
    title: "GitLab CI/CD",
    text: "Настроил сборку Docker-образа, проверку запуска приложения и сканирование. Развёртывание на учебном стенде имитировал отдельной задачей с ручным запуском.",
  },
  "gitlab-runner": {
    title: "GitLab Runner",
    text: "Настроил запуск задач сборки и проверки образов на отдельной Linux-машине с доступом к Docker.",
  },
  "trivy": {
    title: "Trivy",
    text: "Добавил в GitLab CI проверку Docker-образов на известные уязвимости. Результаты сохранялись в отчёте для разбора.",
  },
  "prometheus": {
    title: "Prometheus",
    text: "Настроил сбор метрик двух тестовых сервисов и правила оповещения об их недоступности. Проверил срабатывание правил при остановке сервиса.",
  },
  "alertmanager": {
    title: "Alertmanager",
    text: "Настроил уведомления о сбое и восстановлении. Проверил оба сообщения при остановке и повторном запуске сервиса.",
  },
  "grafana": {
    title: "Grafana",
    text: "Собрал панель с метриками и журналами двух сервисов. Проверил, что выбор сервиса и интервала времени применяется к обеим частям панели.",
  },
  "loki": {
    title: "Loki",
    text: "Собрал журналы двух сервисов в одном месте. В Grafana можно выбрать сервис и сопоставить записи с графиками за тот же период.",
  },
  "ms-sql": {
    title: "MS SQL",
    text: "В бэк-офисе на Laravel использовал MS SQL для работы с каталогом электронных компонентов, производителями и поставщиками.",
  },
  "jquery": {
    title: "jQuery",
    text: "Использовал jQuery в интерфейсе бэк-офиса для работы со справочниками электронных компонентов.",
  },
  "tilda": {
    title: "Tilda",
    text: "Разработал отдельную панель на Laravel. Данные из неё отображались в виджете на Tilda, где посетители могли искать и фильтровать позиции.",
  },
  "prestashop": {
    title: "PrestaShop",
    text: "Настроил каталог мебели, карточки товаров, корзину и оформление заказа. Подключил приём онлайн-платежей через Яндекс.Кассу.",
  },
  "bitrix24": {
    title: "Битрикс24",
    text: "Подключил открытую линию Битрикс24 на лендинге автоматического теплового пункта для связи с посетителями.",
  },
  "yandex-metrika": {
    title: "Яндекс Метрика",
    text: "Подключил аналитику на лендинге и в интернет-магазине. В магазине настроил отслеживание поведения посетителей и конверсий.",
  },
  "yandex-kassa": {
    title: "Яндекс.Касса",
    text: "Подключил Яндекс.Кассу к магазину на PrestaShop, чтобы покупатели могли оплатить заказ онлайн. Платежи принимало ООО.",
  },
};

// Связи с существующими работами; пустой массив означает отсутствие близкого кейса.
const skillProjects = {
  vllm: ["gpu-model-serving"],
  "nvidia-gpu": ["gpu-model-serving"],
  pytorch: ["gpu-model-serving"],
  kvm: ["gpu-model-serving"],
  ansible: ["gpu-model-serving"],
  docker: ["gitlab-cicd", "observability-stack", "gpu-model-serving"],
  "docker-compose": ["observability-stack"],
  cicd: ["gitlab-cicd"],
  "gitlab-cicd": ["gitlab-cicd"],
  "gitlab-runner": ["gitlab-cicd"],
  trivy: ["gitlab-cicd"],
  prometheus: ["observability-stack"],
  grafana: ["observability-stack"],
  alertmanager: ["observability-stack"],
  loki: ["observability-stack"],
  kubernetes: [],
  php: ["laravel-tilda-backoffice", "landing-existing", "store-existing"],
  laravel: ["laravel-tilda-backoffice"],
  sql: ["laravel-tilda-backoffice"],
  "ms-sql": ["laravel-tilda-backoffice"],
  postgresql: [],
  redis: [],
  rabbitmq: [],
  javascript: ["laravel-tilda-backoffice"],
  typescript: [],
  vue: [],
  jquery: ["laravel-tilda-backoffice"],
  html: ["landing-existing"],
  css: ["landing-existing"],
  npm: [],
  wordpress: [],
  prestashop: ["store-existing"],
  tilda: ["laravel-tilda-backoffice"],
  bitrix24: ["landing-existing"],
  "yandex-metrika": ["store-existing", "landing-existing"],
  "yandex-kassa": ["store-existing"],
};

const skillButtons = document.querySelectorAll("#skills .skill-button");
const detailsBlock = document.getElementById("skillDetails");
const titleEl = document.getElementById("skillTitle");
const textEl = document.getElementById("skillText");
const closeBtn = document.getElementById("skillCloseBtn");
const projectsBlock = document.getElementById("skillProjects");
const projectsLabel = document.getElementById("skillProjectsLabel");
const projectLinks = document.getElementById("skillProjectLinks");
let currentTrigger = null;

function revealIfNeeded(element) {
  const bounds = element.getBoundingClientRect();
  if (bounds.top < 0 || bounds.bottom > window.innerHeight) {
    element.scrollIntoView({ block: "start", behavior: "instant" });
  }
}

function renderSkillProjects(skillKey) {
  projectLinks.replaceChildren();
  for (const id of skillProjects[skillKey]) {
    const project = document.getElementById(id);
    const link = document.createElement("a");
    link.href = "#" + id;
    link.textContent = project.querySelector("h4").textContent;
    link.addEventListener("click", (event) => {
      if (event.detail === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
        project.focus({ preventScroll: true });
      }
    });
    const item = document.createElement("li");
    item.append(link);
    projectLinks.append(item);
  }
  const count = projectLinks.children.length;
  projectsBlock.hidden = count === 0;
  projectsLabel.textContent = count === 1 ? "Связанный проект" : count > 1 ? "Связанные проекты" : "";
}

function setActiveSkill(button) {
  skillButtons.forEach((item) => {
    item.classList.toggle("active", item === button);
    item.setAttribute("aria-expanded", String(item === button));
  });
}

function openSkillDetails(button, keyboard) {
  const data = skillsData[button.dataset.skill];
  titleEl.textContent = data.title;
  textEl.textContent = data.text;
  renderSkillProjects(button.dataset.skill);
  button.closest(".skill-group").append(detailsBlock);
  detailsBlock.hidden = false;
  currentTrigger = button;
  setActiveSkill(button);
  if (keyboard) titleEl.focus({ preventScroll: true });
  revealIfNeeded(titleEl);
}

function closeSkillDetails() {
  const trigger = currentTrigger;
  if (!trigger) return;
  detailsBlock.hidden = true;
  setActiveSkill(null);
  currentTrigger = null;
  trigger.focus({ preventScroll: true });
  revealIfNeeded(trigger);
}

skillButtons.forEach((button) => {
  button.disabled = false;
  button.addEventListener("click", (event) => {
    if (currentTrigger === button) closeSkillDetails();
    else openSkillDetails(button, event.detail === 0);
  });
});

document.getElementById("skillsHint").hidden = false;
closeBtn.addEventListener("click", closeSkillDetails);
document.getElementById("skills").addEventListener("keydown", (event) => {
  if (event.key === "Escape" && currentTrigger &&
      (detailsBlock.contains(event.target) || event.target === currentTrigger)) {
    closeSkillDetails();
  }
});
