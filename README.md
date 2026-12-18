# BizPilot AI Worker MVP 0.2

1. Распакуйте архив.
2. В GitHub `sbarkov88/BizPilot-AI` замените содержимое репозитория файлами из архива, включая `public/`, `src/` и `wrangler.jsonc` в корне.
3. Удалите старую папку `functions/`, если она осталась.
4. Commit changes в `main`; Cloudflare должен автоматически запустить `npx wrangler deploy`.
5. Не удаляйте существующий Worker.

После успешного деплоя добавьте секрет:
Cloudflare → Workers & Pages → bizpilot-ai → Settings → Variables and secrets → Add → Type `Secret` → Name `OPENAI_API_KEY` → Value: ваш API-ключ → Save/Deploy.

При необходимости добавьте обычные Variables `OPENAI_BASE_URL=https://api.openai.com/v1` и `OPENAI_MODEL` с точным именем модели, доступной вашему аккаунту.

API-ключ не помещайте в GitHub, HTML или JavaScript. API-провайдер может взимать плату; проверьте доступность и цены.

Проверка: GET `/api/generate` должен отвечать 405. После добавления ключа POST из интерфейса должен вернуть `mode: ai`; без ключа — `mode: demo`.

Это MVP: нет регистрации, базы, подписок, платежей и серверных лимитов. Перед коммерческим запуском нужны безопасность, лимиты, политика персональных данных и проверка правовых требований.
