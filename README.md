# 이코 for Firefox (이클래스 도와주는 코끼리)

> 본 프로젝트는 [`karpitony/dgu-ecko`](https://github.com/karpitony/dgu-ecko) (MIT License)를 기반으로 한 **비공식 Firefox MV3 포팅 포크**입니다.  
> 공식 Chrome 버전은 [Chrome 웹 스토어](https://chromewebstore.google.com/detail/이코-이클래스-도와주는-코끼리/jmcmadbhcejffmkgomehebjpglhfmggp)에서 설치할 수 있습니다.

<p align="center">
  <br>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="license"/></a>
  <img src="https://img.shields.io/badge/Firefox-MV3-FF7139?logo=firefox-browser&logoColor=white" alt="firefox-mv3"/>
  <img src="https://img.shields.io/badge/Chrome-MV3-4285F4?logo=google-chrome&logoColor=white" alt="chrome-mv3"/>
  <br>
</p>

## 소개

**이코(Ecko)** 는 동국대학교 e-Class(`eclass.dongguk.edu`)의 과제와 사이버 강의(VOD) 현황을 사이드바에서 한눈에 확인하고, 불필요한 팝업과 UI 요소를 정리해 주는 브라우저 확장 프로그램입니다.

## 원본 대비 주요 변경점 (Fork)

- **Firefox Manifest V3 지원**: `sidebar_action` 기반 사이드바 통합 및 `Alt+Shift+E` 단축키 지원
- **Firefox 데이터 로딩 수정**: 백그라운드 직접 fetch 및 HTML 파싱 방식으로 Firefox 환경에서도 강의·과제·VOD 목록을 안정적으로 수집
- **테마 및 사이드바 UI 재구성**: 동국대 컬러 기반 라이트/다크 모드 추가, 좁은 사이드바에 맞춘 고밀도 리스트 레이아웃 적용
- **현재 탭 이동**: 과제·동영상 강의 및 e-Class 이동 클릭 시 현재 활성 탭에서 바로 열림 (`Ctrl`/`Cmd`/`Shift` 클릭 또는 휠 클릭 시 새 탭 유지)

## 주요 기능

### 1. 강의별 과제 & 사이버 강의 통합 뷰

사이드바에서 수강 중인 모든 강의의 과제와 사이버 강의 현황을 한 화면에서 확인할 수 있습니다.  
마감 임박 정도에 따라 D-Day와 색상이 강조되며, 제출 또는 수강을 완료한 항목은 완료 상태로 표시됩니다.

> ※ 마감일이 지난 항목은 표시되지 않습니다.

### 2. 화면을 가리는 방해 요소 제거

공지 팝업, 전체 화면 안내 모달, AI 튜터 채팅창 등 화면을 가리는 요소를 자동으로 숨깁니다. (설정에서 개별 켜기/끄기 가능)

### 3. 강의 페이지 3주차씩 보기

기존 1주차 단위 UI를 3주차씩 확장하여 한 번에 확인할 수 있습니다. (설정에서 켜기/끄기 가능)

### 4. 알림 오류 수정

e-Class의 알림 숫자가 갱신되지 않는 문제를 보완하여, 기준값 대비 새로 도착한 알림 수만 정확히 표시합니다.

## 로컬 빌드 및 실행

Node.js(20+)와 `pnpm` 환경에서 실행할 수 있습니다.

```bash
pnpm install

# 개발 서버
pnpm run dev:firefox   # Firefox MV3
pnpm run dev           # Chrome MV3

# 프로덕션 빌드 및 패키징
pnpm run compile       # TypeScript 타입 체크
pnpm run build:firefox # Firefox MV3 빌드 (.output/firefox-mv3)
pnpm run zip:firefox   # Firefox 배포용 .zip 및 소스 패키지 생성
pnpm run build         # Chrome MV3 빌드 (.output/chrome-mv3)
```

## 기여 및 문의

- 버그 제보 및 기능 제안은 [Issues](https://github.com/colormint/dgu-ecko-firefox/issues)에 등록해 주세요.
- 프로젝트 구조와 개발 가이드는 [CONTRIBUTING.md](./CONTRIBUTING.md)를 참고해 주세요.
- 개인정보 처리방침은 [PRIVACY.md](./PRIVACY.md)를 참고해 주세요.

## 라이선스 및 출처

- 원작자: Yunseok Song ([`karpitony/dgu-ecko`](https://github.com/karpitony/dgu-ecko))
- 라이선스: [MIT License](./LICENSE)
