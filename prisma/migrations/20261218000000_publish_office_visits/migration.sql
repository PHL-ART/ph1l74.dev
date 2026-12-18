BEGIN;

INSERT INTO projects (shortname, title, year, description, "isActive", url)
VALUES ('contact-tracing', 'Регистрация посещений офиса', 2020, 'Сервис для портала SharePoint помогает сотрудникам планировать посещения офиса. Сотрудник выбирает день, проверяет наличие свободных мест и регистрирует визит. Для приглашения гостя он выбирает посетителя и площадку, проверяет сведения и сохраняет заявку. Все зарегистрированные визиты видны в общем журнале.

Основной задачей была загрузка документов и их прикрепление к заявке. Для крупных файлов доработали механизм загрузки в SharePoint: приложение отправляло файл на сервер по частям, рекурсивно вызывая отправку следующей части до завершения загрузки.

В демо регистрацию визита можно пройти от имени сотрудника ACME. Профили вымышлены, заявки хранятся в памяти вкладки до перезагрузки страницы.

Технический стек исходного приложения — React, TypeScript, Redux, Redux Thunk, React Final Form, styled-components, i18next и Webpack. Интеграция с SharePoint выполнена через REST API. Демо использует HTML, CSS и JavaScript и открывается через маршрут Next.js.', false, '/demo/contact-tracing');

INSERT INTO "_CategoryToProject" ("A", "B")
SELECT c.id, p.id FROM categories c CROSS JOIN projects p
WHERE c.name = 'development' AND p.shortname = 'contact-tracing';

INSERT INTO project_tags ("projectId", "tagId")
SELECT p.id, t.id FROM projects p CROSS JOIN tags t
WHERE p.shortname = 'contact-tracing' AND t.name IN ('sharepoint', 'frontend', 'react', 'typescript', 'js', 'rest', 'css', 'web');

INSERT INTO images ("projectId", "order", url, alt)
SELECT p.id, i.position, '/demos/contact-tracing/gallery/' || i.filename, i.caption
FROM projects p CROSS JOIN (VALUES
  (0, '01-office.png', 'Выбор даты и свободные места в офисе'),
  (1, '02-guest.png', 'Проверка данных гостя перед регистрацией'),
  (2, '03-log.png', 'Зарегистрированные визиты в журнале посещений')
) AS i(position, filename, caption)
WHERE p.shortname = 'contact-tracing';

COMMIT;