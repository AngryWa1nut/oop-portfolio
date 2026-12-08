# 포트폴리오의 객체지향 개선

[실행 페이지](https://angrywa1nut.github.io/oop-portfolio/) · [개선 전 코드](https://github.com/AngryWa1nut/oop-portfolio/tree/574d0eba58ed22c33070893022bd4f823a1201c1) · [변경 사항 비교](https://github.com/AngryWa1nut/oop-portfolio/compare/574d0eba58ed22c33070893022bd4f823a1201c1...main)

1차 과제에서는 연구 성과와 경험을 `index.html`에 직접 적었다. 항목을 추가할 때마다 카드의 HTML도 함께 수정해야 했다. 2차 과제에서는 기존 SERC 연구 성과와 학부연구생 경험을 데이터 파일로 옮겼다. 테마 메뉴에는 기기 설정을 다시 따를 수 있도록 **System**을 추가했다.

## 연구 성과와 경험

[portfolio-data.js](portfolio-data.js)에 항목을 추가하고 `index.html`을 새로고침하면 된다. `publication`은 **Selected research**에, `experience`는 **Research experience**에 표시된다. 카드의 HTML은 [index.html](index.html)에 있는 템플릿을 사용한다.

| 유형 | 입력할 내용 |
| --- | --- |
| 공통 | `id`, `type`, `title`. ID는 소문자, 숫자, 하이픈으로 만들고 항목마다 다르게 지정한다. |
| 연구 성과 | `venue`(학회명), `status`(상태), `description`(설명) |
| 연구 경험 | `organization`(소속), `institution`(기관), `startMonth`(시작 월). 월은 `YYYY-MM`으로 적고, 진행 중이면 `endMonth`를 `null`로 둔다. `supervisor`와 `details`는 필요할 때 적는다. |

### 항목을 등록하는 코드

예를 들어 `2026-04`에 시작한 경험의 종료 월을 `2026-03`으로 적으면 `PortfolioEntry`에서 오류가 난다. 기간은 항목 하나를 읽으면 확인할 수 있다. ID 중복은 기존 목록을 봐야 하므로 `PortfolioCatalog`에서 검사하도록 했다.

```js
const entry = new PortfolioEntry(record);
const { id } = entry.data;
if (this.#entries.has(id)) {
  throw new Error(`Duplicate portfolio entry id: ${id}.`);
}
this.#entries.set(id, entry);
```

두 검사를 통과한 항목이 목록에 들어간다. 잘못된 항목은 콘솔에 이유를 남기고 다음 항목을 읽는다. `renderPortfolio()`는 목록에서 유형별로 항목을 받아 카드에 채운다. 코드는 [portfolio.js](portfolio.js)에 있다.

## 테마

기존에는 처음에 기기 설정을 따르다가 버튼을 누르면 밝거나 어두운 테마로 고정됐다. 버튼을 **System / Light / Dark** 메뉴로 바꾸면서, 사용자가 고른 값과 화면에 적용할 색을 따로 관리했다.

기기가 다크 모드일 때 `System → Light → System`으로 바꾸면 다음과 같다.

| 사용자 선택 | `ThemePreference`가 보관하는 값 | 화면에 적용되는 색상 |
| --- | --- | --- |
| 처음의 `System` | `system` | `dark` |
| `Light` 선택 | `light` | `light` |
| 다시 `System` 선택 | `system` | `dark` |

```js
get effectiveTheme() {
  if (this.#mode !== "system") return this.#mode;
  return this.#systemDark ? "dark" : "light";
}
```

[theme.js](theme.js)의 `ThemeView`가 메뉴에서 고른 값을 전달하면 `ThemePreference.choose()`가 허용된 값인지 확인한다. 유효한 값은 `ThemeStorage`가 브라우저에 저장하고, `ThemeView`는 계산된 색을 화면에 적용한다. 이렇게 두면 화면 없이도 모드 선택 규칙을 테스트할 수 있다. 과제용 저장 키는 1차 사이트의 키와 다르게 뒀다. 브라우저가 저장을 차단하면 선택은 현재 페이지에서만 유지된다.

테마 처리를 옮긴 뒤 [profile.js](profile.js)는 스크롤 위치에 맞춰 메뉴를 강조하는 데 사용한다. 메뉴와 카드 간격은 [profile.css](profile.css)에 있다.

## 확인한 내용

| 확인한 방법 | 결과 |
| --- | --- |
| 로컬 사본의 데이터 파일에 테스트용 연구 성과 한 건 추가 | Chrome에서 새 카드가 **Selected research**에 표시됐다. |
| 기존 ID를 다시 쓰거나, 종료 월을 시작 월보다 앞서게 입력 | 해당 카드는 나오지 않았고 SERC와 학부연구생 카드는 계속 표시됐다. |
| 진행 중인 경험과 같은 달에 시작하고 끝난 경험을 각각 등록 | 둘 다 등록된다. 진행 중인 경험의 종료 시점은 `Present`로 표시된다. |
| **Dark**를 고르고 새로고침한 뒤 **System** 선택 | Chrome에서 **Dark** 선택이 복원됐고, **System**을 고르면 기기 설정에 맞춰 밝은 화면으로 돌아왔다. |

저장소를 내려받아 `index.html`을 열면 된다. 파일 URL에서 테마 저장이 제한되면 `python -m http.server 8000`으로 실행한 뒤 `http://localhost:8000/`에 접속한다. Node.js 20 이상에서 아래 명령으로 테스트를 실행할 수 있다. 콘텐츠 6개와 테마 4개가 모두 통과했다.

```sh
node --test portfolio.test.cjs theme.test.cjs
```

## 출처

[1차 과제 포트폴리오](https://angrywa1nut.github.io/)의 배포 결과에서 HTML과 기본 스타일을 가져왔다. 원본 사이트는 [Jekyll](https://jekyllrb.com/), [al-folio](https://github.com/alshedivat/al-folio), [Tailwind CSS](https://tailwindcss.com/)를 사용했다. [기존 MIT 라이선스](LICENSE)를 함께 뒀다.
