# 쉬운 버전: 구글시트 연동 준비된 PWA

## 실행
```bash
npm install
npm run dev
```
브라우저: http://localhost:3000

## 1) 구글시트 샘플 만들기
1. Google Sheets 새로 만들기
2. 아래 시트 이름을 `readings`로 바꾸기
3. A1에 아래 헤더 붙여넣기

date_et,book_code,book_kr,start_chap,start_verse,end_chap,end_verse,type,title,note

4. 2행부터 예시 데이터 붙여넣기
2026-01-08,mat,마태복음,5,1,5,12,verse_range,산상수훈(복),
2026-01-09,gen,창세기,1,,1,,chapter,,
2026-01-13,act,사도행전,2,,4,,chapter_range,,

5. Share(공유) → 링크가 있는 모든 사용자 → 보기

## 2) 앱에 시트 ID 적용
- `.env.local` 파일을 만들고 아래처럼 넣습니다.
(예시는 `.env.local.example` 참고)

NEXT_PUBLIC_SHEET_CSV_URL=https://docs.google.com/spreadsheets/d/SPREADSHEET_ID/gviz/tq?tqx=out:csv&sheet=readings


## 추가된 기능
- 비밀번호 로그인: 10041004 (브라우저 localStorage에 저장)
- 듣기/읽기: 페이지 아래 iframe으로 표시(막히면 '새 창 열기'로 대체)


## 현재 설정
- Google Sheet CSV URL: https://docs.google.com/spreadsheets/d/1ARMwFjlm4IPOhqziPRonKYu_LkrltYO4/gviz/tq?tqx=out:csv&gid=0
- 비밀번호: 10041004 (매번 입력, 저장 안 함)

## 서버에 올려서 모두 사용하게 하기 (Vercel 추천)

### 방법 1) 가장 쉬운 방법: Vercel (무료로 시작 가능)
1) https://vercel.com 접속 → 가입(Sign up)
2) 이 프로젝트를 GitHub에 업로드
   - GitHub에서 새 Repository 생성
   - 이 폴더 내용을 통째로 업로드(push)
3) Vercel에서 **New Project** → 방금 만든 GitHub repo 선택 → Import
4) (중요) Environment Variables에 아래를 추가
   - Key: `NEXT_PUBLIC_SHEET_CSV_URL`
   - Value: `.env.local`에 들어있는 구글시트 CSV URL 그대로
5) Deploy 누르면 전 세계 어디서든 접속 가능한 URL이 생성됩니다.

### 도메인 연결(내 도메인 사용)
Vercel Project → Settings → Domains → 도메인 입력
안내대로 DNS 레코드를 추가하면 연결됩니다.

### 업데이트 방법
구글시트만 수정하면 앱은 자동 반영(새로고침 시 반영).
코드 수정은 GitHub에 push → Vercel이 자동 재배포합니다.

### 참고
- 지금은 “매번 비밀번호 입력” 방식이라, 사용자에게 비밀번호를 알려줘야 접속 가능합니다.
- 완전 공개(비번 없이)로 바꾸고 싶으면 AuthGate를 제거하면 됩니다.

## Netlify로 배포하기 (원하시는 방식)

### 1) GitHub에 업로드
- 이 프로젝트 폴더를 GitHub repo로 올립니다.

### 2) Netlify 연결
1. https://app.netlify.com 로그인
2. **Add new site** → **Import an existing project**
3. GitHub 연결 → repo 선택
4. Build settings
   - Build command: `npm run build`
   - (Next.js는 플러그인이 처리합니다. `netlify.toml`이 이미 포함되어 있어요)

### 3) 환경변수(중요)
Netlify 사이트 → **Site configuration** → **Environment variables** 에서 추가:
- `NEXT_PUBLIC_SHEET_CSV_URL` = 구글시트 CSV URL

### 4) 배포
- Deploy 하면 URL이 생성됩니다.
- 코드를 GitHub에 push 하면 Netlify가 자동 재배포합니다.

### PWA(홈 화면 설치) 참고
- HTTPS 배포에서만 PWA 설치가 잘 동작합니다. (Netlify 기본 도메인은 HTTPS 지원)
"# bible" 
