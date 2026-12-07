# 포트폴리오 테마의 객체지향 개선

[실행 페이지](https://angrywa1nut.github.io/oop-portfolio/) · [개선 전 코드](https://github.com/AngryWa1nut/oop-portfolio/tree/574d0eba58ed22c33070893022bd4f823a1201c1) · [변경 사항 비교](https://github.com/AngryWa1nut/oop-portfolio/compare/574d0eba58ed22c33070893022bd4f823a1201c1...main)

## 개선 대상

1차 과제의 포트폴리오는 시스템 색상 설정으로 시작하고, 테마 버튼을 누른 뒤부터는 밝게 또는 어둡게를 고정했다. 초기 스크립트와 클릭 처리 스크립트가 각각 저장 값을 읽었고, 한 번 수동으로 선택한 뒤 시스템 설정을 다시 따를 방법이 화면에 없었다. 헤더에서 **System**, **Light**, **Dark**를 선택할 수 있게 하고, 선택과 실제로 적용되는 색상을 한 객체에서 관리하도록 바꿨다. 기존 페이지의 콘텐츠, 섹션 이동, 밝고 어두운 색상은 유지했다.

개선 전 커밋은 1차 포트폴리오의 배포 HTML과 스타일, 기존 JavaScript 동작을 독립 실행할 수 있도록 정적 파일로 보존한 것이다. 원본의 `appearance.js`는 비교용 사본에서 `theme.js`라는 이름으로 두었다. 1차 Jekyll의 배포 결과를 재사용해 이 과제 저장소에서 HTML을 바로 열 수 있다.

## 실행 방법

공개 실행 페이지를 열거나 저장소를 내려받아 루트의 `index.html`을 브라우저에서 연다. 브라우저의 파일 URL별 저장 정책이 다르면 루트에서 `python -m http.server 8000`을 실행하고 `http://localhost:8000/`으로 확인할 수 있다. 자동 검증은 Node.js 20 이상에서 다음 명령으로 실행한다.

```sh
node --test theme.test.cjs
```

## 변경한 파일

| 파일 | 개선 전 | 개선 후 |
| --- | --- | --- |
| [index.html](index.html#L64) | 달·해 아이콘 버튼으로 두 색상 전환 | `#theme-mode`에서 **System**, **Light**, **Dark** 선택 |
| [theme.js](theme.js#L4) | 초기 스크립트가 저장값을 읽고 첫 색상 적용 | `ThemePreference`, `ThemeStorage`, `ThemeView`를 `mountTheme()`에서 연결해 초기 적용과 이후 변경 처리 |
| [profile.js](profile.js#L2) | 테마 버튼·시스템 변경 처리와 스크롤 내비게이션 처리 | 스크롤 내비게이션을 담당하고, 테마 이벤트 처리는 `theme.js`로 이동 |
| [profile.css](profile.css#L41) | 원형 테마 버튼과 아이콘 스타일 | 선택 메뉴 스타일을 적용하고, 기존 테마 색상 변수 재사용 |
| [theme.test.cjs](theme.test.cjs#L5) | 기준 커밋에 테스트 파일 없음 | 시스템 변경, 잘못된 요청, 저장소 접근 실패, 화면·저장값의 일치 검증 |

## 객체의 역할과 협력

| 객체 | 관리하는 상태와 동작 |
| --- | --- |
| `ThemePreference` | 사용자가 고른 모드와 현재 시스템 테마를 관리한다. 허용된 모드만 받아들이고 두 값을 바탕으로 실제 색상을 결정한다. |
| `ThemeStorage` | 과제용 키에 선택한 모드를 읽고 쓴다. 브라우저 저장소 접근에 실패하면 현재 페이지에서 계속 테마를 조작할 수 있게 한다. |
| `ThemeView` | 화면의 선택 이벤트를 전달하고, 적용 색상에 맞춰 HTML의 `data-theme`, 브라우저 테마 색상, 선택 목록을 갱신한다. |

### 실제 코드에서 보는 선택과 적용

[`ThemePreference.effectiveTheme`](theme.js#L17)는 화면에 적용할 색상을 계산한다. 시스템이 어두운 상태에서 **Light**를 고르면 `light`를 반환한다. 다시 **System**을 고르면 현재 시스템 색상인 `dark`를 반환한다.

```js
get effectiveTheme() {
  if (this.#mode !== "system") return this.#mode;
  return this.#systemDark ? "dark" : "light";
}
```

#### 선택 모드와 적용 색상의 변화

기기의 테마가 어둡게 설정된 상태에서 `System → Light → System` 순서로 선택하면 다음과 같이 동작한다.

| 사용자 조작 | `ThemePreference`에 저장된 모드 | 화면에 적용되는 색상 |
| --- | --- | --- |
| 처음에 `System`으로 설정되어 있음 | `system` | `dark` |
| `Light` 선택 | `light` | `light` |
| 다시 `System` 선택 | `system` | `dark` |

`System`은 기기 설정을 따르겠다는 사용자 선택이다. `ThemePreference`가 이 선택을 보관하고, `effectiveTheme`이 현재 기기 설정을 바탕으로 화면에 적용할 색상을 계산한다.

[`mountTheme()`](theme.js#L80)는 선택 이벤트를 실제 기능에 연결한다. 예를 들어 사용자가 **Dark**를 고르면 `ThemeView`가 `dark`를 전달하고, `choose()`가 승인하면 저장한다. `render()`는 현재 모드와 계산된 색상을 `ThemeView`에 넘긴다. `sepia`처럼 허용되지 않은 값이면 `choose()`가 기존 모드를 유지해 저장이 건너뛰어지고 화면에는 기존 선택이 다시 표시된다.

```js
const render = () => view.render(preference.mode, preference.effectiveTheme);

// DOMContentLoaded 콜백 내부에서 선택 이벤트를 연결한다.
view.connect(mode => {
  if (preference.choose(mode)) storage.save(preference.mode);
  render();
});
```

## 설계 결정과 한계

1. **모드와 적용 색상을 구분했다.** `ThemePreference`의 비공개 필드에 모드를 보관하고 `choose()`로만 바꾼다. 예를 들어 `System`으로 선택한 상태에서 실제 색상은 `dark`일 수 있다. 이 구분 덕분에 저장한 모드에 따라 새로고침 이후에도 같은 규칙을 적용하고, 잘못된 변경 요청을 거부해 유효한 상태를 유지할 수 있다.
2. **화면과 저장 기능을 객체로 조합했다.** 이전처럼 이벤트 처리 안에서 상태 판단, 화면 갱신, 저장을 함께 할 수도 있다. 역할을 나누면 DOM과 관계없이 규칙을 테스트하거나 저장 방식을 교체할 수 있다. 대신 초기 연결 코드가 필요하며, 저장을 차단한 브라우저에서는 선택이 현재 페이지에서만 유지된다. 과제용 저장 키를 별도로 사용하므로 같은 도메인의 1차 포트폴리오 테마 선택과 충돌하지 않는다.

## 동작 확인

| 입력 또는 요청 | 예상 결과 | 실제 결과 |
| --- | --- | --- |
| 브라우저에서 **Dark** 선택 후 새로고침 | 화면이 어두워지고 새로고침 후에도 **Dark** 유지 | Chrome에서 화면과 선택값 유지 확인 |
| **Dark** 상태에서 **System**으로 변경 | 현재 기기의 색상 설정으로 복귀 | Chrome의 밝은 시스템 설정에서 밝은 화면 복원 확인 |
| 수동 **Light** 상태와 **System** 상태에서 각각 시스템을 어둡게 변경 | 수동 상태는 밝게 유지되고 시스템 상태만 어둡게 전환 | 자동 테스트에서 두 경우 모두 확인 |
| 저장값 또는 변경 요청에 `sepia` 전달 | 저장값이면 **System**으로 시작하고, 변경 요청이면 유효한 기존 상태를 유지 | 자동 테스트에서 화면 값과 저장값 유지까지 확인 |
| `localStorage` 접근 실패 | 초기에는 **System**으로 시작하고 저장 시 예외가 전파되지 않음 | 자동 테스트에서 확인 |

자동 테스트 4개가 모두 통과했다. Chrome에서 1차 포트폴리오의 연구 관심사와 상단 탐색 메뉴가 표시되는 것도 확인했다.

## 출처

- [1차 과제 포트폴리오](https://angrywa1nut.github.io/)
- 기존 사이트의 정적 HTML 및 기본 스타일은 [Jekyll](https://jekyllrb.com/), [al-folio](https://github.com/alshedivat/al-folio), [Tailwind CSS](https://tailwindcss.com/)를 사용한 배포 결과다. 기존 [MIT 라이선스](LICENSE)를 함께 포함했다.
