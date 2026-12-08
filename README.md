# 포트폴리오의 객체지향 개선

[실행 페이지](https://angrywa1nut.github.io/oop-portfolio/) · [개선 전 코드](https://github.com/AngryWa1nut/oop-portfolio/tree/574d0eba58ed22c33070893022bd4f823a1201c1) · [변경 사항 비교](https://github.com/AngryWa1nut/oop-portfolio/compare/574d0eba58ed22c33070893022bd4f823a1201c1...main)

2차 과제에서는 연구 성과와 경험을 추가하는 방법과 테마 설정을 바꿨다. 연구 항목은 한 파일에서 관리하고, 테마는 사용자가 밝거나 어두운 색을 고른 뒤에도 기기 설정으로 돌아갈 수 있게 했다.

## 연구 성과와 경험

### 기존 코드

SERC의 제목, 학회명, 설명은 **Selected research**의 HTML에 직접 들어 있었다. 학부연구생의 소속과 기간도 **Research experience**에 같은 방식으로 적었다. 항목을 하나 추가하려면 해당 부분의 태그를 복사해서 내용을 바꿔야 했다. [기존 index.html](https://github.com/AngryWa1nut/oop-portfolio/blob/574d0eba58ed22c33070893022bd4f823a1201c1/index.html)

```html
<h3 id="serc-title">SERC: LDPC-Inspired Semantic Error Correction</h3>
<p>Research on semantic error correction inspired by LDPC codes.</p>
```

### 바꾼 방식

같은 SERC 항목을 등록하는 과정을 보면 어디를 수정해야 하는지가 달라졌다. 기존에는 `index.html`에 제목과 설명을 포함한 카드 태그를 썼다. 지금은 `portfolio-data.js`에 `id: "serc"`, `type: "publication"`, 제목과 학회명 등을 적는다. 페이지를 열면 `loadPortfolio()`가 이 데이터를 읽어 `PortfolioCatalog.add()`에 넘긴다. 등록이 끝나면 `renderPortfolio()`가 `list("publication")`으로 연구 성과를 받아 `index.html`의 카드 틀에 제목과 설명을 채운다.

새 연구 성과를 올릴 때는 [portfolio-data.js](portfolio-data.js)에 한 건을 추가하고 `index.html`을 새로고침하면 된다. 연구 경험도 같은 방식으로 추가한다. 학부연구생 항목은 `startMonth: "2026-04"`, `endMonth: null`로 두었고, 화면에서는 `Apr 2026 — Present`로 표시된다.

| 유형 | 입력할 내용 |
| --- | --- |
| 공통 | `id`, `type`, `title`. ID는 소문자, 숫자, 하이픈으로 만들고 항목마다 다르게 지정한다. |
| 연구 성과 | `venue`(학회명), `status`(상태), `description`(설명) |
| 연구 경험 | `organization`(소속), `institution`(기관), `startMonth`(시작 월). 월은 `YYYY-MM`으로 적고, 진행 중이면 `endMonth`를 `null`로 둔다. `supervisor`와 `details`는 필요할 때 적는다. |

### 검사를 두 곳에 둔 이유

예를 들어 `2026-04`에 시작한 경험의 종료 월을 `2026-03`으로 적으면 `PortfolioEntry`에서 오류가 난다. 기간은 항목 하나를 읽으면 확인할 수 있다. ID 중복은 기존 목록을 봐야 하므로 `PortfolioCatalog`에서 검사하도록 했다.

```js
const entry = new PortfolioEntry(record);
const { id } = entry.data;
if (this.#entries.has(id)) {
  throw new Error(`Duplicate portfolio entry id: ${id}.`);
}
this.#entries.set(id, entry);
```

검증이 끝난 항목은 `PortfolioEntry`의 비공개 필드 `#data`에 보관한다. 등록할 때 활동 설명 배열도 복사하고, 데이터 객체와 복사한 배열에 `Object.freeze()`를 적용했다. 그래서 등록 뒤에 원래 배열을 수정하거나 화면 코드에서 활동 설명을 바꾸려 해도 검증된 값이 유지된다. `PortfolioCatalog`도 항목을 비공개 `Map`에 두고, `list()`로 요청받은 유형의 새 배열을 돌려준다. 이 배열에서 항목을 빼더라도 등록된 목록에는 영향이 없다.

여기에는 **캡슐화**와 **책임 분리**를 적용했다. 항목의 데이터와 전체 목록을 각각 비공개 필드에 보관해 외부 코드가 등록 상태를 직접 바꾸지 못하게 했다. `PortfolioEntry`는 한 항목의 입력값을 검사하고, `PortfolioCatalog`는 여러 항목을 비교해야 하는 중복 검사를 맡는다.

등록 오류는 콘솔에 이유를 남기고 다음 항목을 읽는다. 두 검사가 끝난 뒤에만 `Map`에 넣기 때문에, 같은 `serc` ID를 다시 등록하려 해도 기존 SERC 카드는 그대로 표시된다.  [portfolio.js](portfolio.js)

### 기존 방식과 비교

HTML에 직접 적는 방식은 항목이 적을 때 한 파일에서 내용과 화면 구성을 같이 확인할 수 있고, JavaScript 없이도 카드가 보인다. 지금 방식은 새 항목을 올릴 때 데이터만 추가하면 같은 형식으로 표시되고, 등록 전에 기간과 중복 ID도 확인할 수 있다. 그만큼 데이터와 카드 템플릿을 연결하는 코드를 함께 관리해야 하며, 브라우저에서 JavaScript가 꺼져 있으면 연구 카드가 표시되지 않는다.

## 테마

### 기존 코드

페이지를 처음 열면 초기 스크립트가 저장된 색을 읽었고, `profile.js`도 저장값을 다시 읽어 사용자가 고정한 색이 있는지 확인했다. 버튼을 누르면 현재 화면 색을 기준으로 반대 색을 골라 저장했다. 아래는 그 버튼에서 색을 정하던 부분이다. [기존 profile.js](https://github.com/AngryWa1nut/oop-portfolio/blob/574d0eba58ed22c33070893022bd4f823a1201c1/profile.js)

```js
const theme = root.dataset.theme === "dark" ? "light" : "dark";
hasPreference = true;
updateTheme(theme);
```

### 바꾼 방식

수동으로 색을 고른 뒤에도 기기 설정으로 돌아갈 수 있게 버튼을 **System / Light / Dark** 메뉴로 바꿨다. **System**을 고른 경우에는 사용자가 선택한 값이 `system`이어도 화면 색은 기기 설정에 따라 달라진다. 그래서 `ThemePreference`에는 선택한 모드를 저장하고, 화면에 쓸 색은 `effectiveTheme`에서 따로 계산하도록 했다.

기기가 다크 모드일 때 `System → Light → System`으로 바꾸면 다음과 같다.

| 사용자 선택 | `ThemePreference`가 보관하는 값 | 화면에 적용되는 색상 |
| --- | --- | --- |
| 처음의 `System` | `system` | `dark` |
| `Light` 선택 | `light` | `light` |
| 다시 `System` 선택 | `system` | `dark` |

기기가 밝은 모드일 때 `Light`를 고른 뒤 기기를 다크 모드로 바꿔도 화면은 밝게 유지된다. 이때 `ThemePreference`는 바뀐 기기 설정을 기억해 둔다. 이후 메뉴에서 `System`을 고르면 그 시점의 기기 설정을 사용해 바로 어두워진다.

```js
get effectiveTheme() {
  if (this.#mode !== "system") return this.#mode;
  return this.#systemDark ? "dark" : "light";
}
```

메뉴에서 **Dark**를 고르면 `ThemeView`가 그 값을 전달한다. `ThemePreference.choose()`에서 허용하는 값이면 `ThemeStorage`가 저장하고, `ThemeView`가 계산된 색을 화면에 적용한다. 브라우저 저장과 화면 처리를 밖으로 빼서, 기기 설정을 바꿨을 때 어떤 색을 써야 하는지 브라우저를 띄우지 않고도 테스트할 수 있다. 저장 키는 1차 사이트와 다르게 뒀다. 브라우저가 저장을 차단하면 선택은 현재 페이지에서만 유지된다. [theme.js](theme.js)

테마 처리를 옮긴 뒤 [profile.js](profile.js)는 스크롤 위치에 맞춰 메뉴를 강조하는 데 사용한다. 메뉴와 카드 간격은 [profile.css](profile.css)에 있다.

## 확인한 내용

| 방법 | 확인한 동작 |
| --- | --- |
| Chrome에서 데이터 파일에 테스트용 연구 성과를 추가한 사본 열기 | 새 카드가 **Selected research**에 표시됐다. |
| Chrome에서 중복 ID와 거꾸로 된 기간을 담은 사본 열기 | 잘못된 두 카드는 나오지 않았고 SERC와 학부연구생 카드는 계속 표시됐다. |
| Chrome에서 **Dark**를 고르고 새로고침한 뒤 **System** 선택 | **Dark** 선택이 복원됐고, **System**을 고르자 기기 설정에 맞춰 밝은 화면으로 돌아왔다. |
| `portfolio.test.cjs` 실행 | 중복 ID가 기존 데이터를 덮어쓰지 않고 잘못된 기간은 목록에 들어가지 않았다. 시작 월과 종료 월이 같은 경험은 정상 등록됐다. |
| `theme.test.cjs` 실행 | `Light`를 선택한 상태에서 기기 설정을 바꿔도 밝은 화면이 유지됐다. 저장소를 읽을 수 없을 때는 `null`을 돌려주고, 쓰기에 실패해도 예외를 밖으로 전달하지 않았다. |

저장소를 내려받아 `index.html`을 열면 된다. 파일 URL에서 테마 저장이 제한되면 `python -m http.server 8000`으로 실행한 뒤 `http://localhost:8000/`에 접속한다. Node.js 20 이상에서 아래 명령으로 테스트를 실행할 수 있다. 콘텐츠 6개와 테마 4개가 모두 통과했다.

```sh
node --test portfolio.test.cjs theme.test.cjs
```

## 출처

[1차 과제 포트폴리오](https://angrywa1nut.github.io/)의 배포 결과에서 HTML과 기본 스타일을 가져왔다. 원본 사이트는 [Jekyll](https://jekyllrb.com/), [al-folio](https://github.com/alshedivat/al-folio), [Tailwind CSS](https://tailwindcss.com/)를 사용했다. [기존 MIT 라이선스](LICENSE)를 함께 뒀다.
