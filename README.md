# Time Tracker (Electron)

작은 플로팅 패널 형태의 데스크톱 타임트래킹 앱입니다.

## 실행

```bash
npm install
npm run dev
```

## 빌드

```bash
npm run build
```

## 설치 패키지 생성

```bash
npm run package
```

Windows에서 권한 정책에 따라 `electron-builder`가 심볼릭 링크 생성 단계에서 실패할 수 있습니다.
그 경우 관리자 권한 터미널 실행 또는 개발자 모드 활성화 후 다시 시도하세요.

## 구현된 기능

- 항상 위(고정) 토글 가능한 플로팅 패널
- 최소화/고정/닫기 버튼 상시 노출
- 드래그 이동 가능한 프레임리스 패널
- 카테고리(이름/색상) 추가 및 선택, 로컬 저장
- 실행/정지 타이머 및 삭제 버튼
- 정지 시 기록 저장 후 마지막 상태 유지
- 재실행 또는 카테고리 변경 시 `00:00:00` 초기화
- 카테고리명 호버 시 오늘/전체 기록 합계 툴팁 표시

## 아이콘 커스터마이징(선택)

기본 아이콘은 앱에 내장된 텍스트/이모지 fallback으로 동작합니다.
원하는 아이콘만 직접 넣으면 해당 버튼만 이미지로 자동 대체됩니다.
이미지 파일이 있으면 원본 크기를 기준으로 자동 스케일 프리셋이 적용됩니다.

- `small`: 긴 변 18px 이하
- `medium`: 긴 변 19~36px
- `large`: 긴 변 37px 이상

아래 경로/파일명으로 이미지를 추가하세요.

- `public/custom-icons/minimize.png`
- `public/custom-icons/pin-on.png`
- `public/custom-icons/pin-off.png`
- `public/custom-icons/close.png`
- `public/custom-icons/category-menu.png`
- `public/custom-icons/delete.png`
- `public/custom-icons/run.png`
- `public/custom-icons/stop.png`
- `public/custom-icons/history.png`

## 폰트 변경

현재 기본 폰트는 `Pretendard`입니다.

- 적용 위치: `src/index.css`
- 현재 설정:
	- `@import url('https://cdn.jsdelivr.net/npm/pretendard/dist/web/static/pretendard.css');`
	- `font-family: 'Pretendard', ...`

원하는 폰트로 바꾸는 방법:

1. `src/index.css`의 `@import` URL을 원하는 웹폰트로 교체
2. 같은 파일의 `font-family` 첫 번째 항목을 원하는 폰트명으로 변경

오프라인/내장 폰트로 쓰고 싶다면:

1. 폰트 파일(`.woff2`)을 `public/fonts/` 아래에 추가
2. `src/index.css`에 `@font-face`를 선언
3. `font-family`에서 해당 이름을 첫 번째로 지정
