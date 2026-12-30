# CJ AI-Ready Studio

시연용 금융 업무 데이터를 활용하는 AI-Ready 사업 수행 지원 데모입니다. 기존 13개 메뉴와 수집·진단, 관리, 표준화, 품질검증, 현업 협업 및 후속 설계 흐름을 유지합니다.

## 실행

```sh
npm install
npm run dev
# 프로덕션 빌드
npm run build
# Node 22.6+ fixture 검사
node --experimental-strip-types tests/demo-data.test.mjs
```

## 시연 데이터 모드

- 15개 부서, 8개 채널, 문서 18,794건, 26개 업무영역·세부 업무 208개, 매뉴얼 후보 416건(그중 시연 대상 10개 업무), 담당자 320명, 인터뷰 60건, 현업 의견 37건.
- 매뉴얼·문서·업무 ID를 연계하며, 문서 진단 및 보안 메타데이터 편집과 현업 참여 상태 변경은 대시보드 집계에 반영됩니다.
- Manual Studio는 편집 가능한 5구획 프롬프트와 원문 기반 규칙 추출·상충 후보 예시를 제공합니다. Ontology Design은 사전 구성된 원문 관계 후보를 생성하고 그래프로 전달합니다. 실측 AI 성능이 아닙니다.
- 변경사항과 실행 이력은 브라우저 localStorage 키 `cj-ai-ready:fake-demo:v4` 및 같은 접두사에 저장합니다. Settings에서 데이터만 초기화할 수 있습니다.
- 데모 UI는 외부 OpenAI 또는 Supabase API를 호출하지 않습니다. 기존 API 라우트 및 기존 로컬 저장 값은 변경하지 않았습니다. 보안등급은 메타데이터 예시이며 실제 접근제어는 구현 범위 밖입니다.
- PoC 후보 5개는 모비젠, 퀀텀에이아이, 후보A, 후보B, 후보C이며 동일한 시연용 초기 점수를 사용합니다. PoC 점수, 품질 평가지표, 문서 규칙, 모든 담당자 및 수치는 임의 시연용 값입니다. 실제 운영 환경 및 실제 고객 데이터에 적용하지 마십시오.

- WM 분류체계(대·중·소분류)와 채널별 문서 용량, 본문/OCR·첨부·링크 형식, 지식 유형·이관 후보를 생성합니다. 실제 게시글·식별자·실측 용량을 사용하지 않습니다. ISA 슬롯·분기 매칭은 처리 상태 시연이며 실제 가입 자격·법령 판단이 아닙니다. 제외된 채널의 문서 1,174건은 집계에서 제거되며 기존 문서 ID와 나머지 브라우저 편집 내역은 유지합니다. 제외된 원문에 의존하는 저장된 분석 결과는 초기화합니다.

### Methodology workbench
- Data Assessment: layout-based parser route selection and manual correction logs; attached comparison metrics are reference material, not Studio performance.
- Knowledge Management: independent business/regime classification, ambiguity review, audience/publication review and source-to-knowledge-to-manual mapping with impact analysis.
- Manual Studio: one draft, two representations (human-readable Markdown and structured AI JSON), with evidence CSV.
- Quality Gate: six independent proposed targets, critical-error gate, and editable paired benchmark cases (Coverage, Hit@K, Recall@K, MRR@K, correctness, faithfulness, completeness).
- Project Control / Settings: two-week checklist, issue ownership and decision tracking, and an editable access-policy design.
- All workbench changes persist in the existing browser workspace and can be exported. No real customer data, automated legal approval, server authorization, external parser execution, or live LLM evaluation is implied.
- Run `node --test tests/*.test.mjs` for fixture and metric tests.

### Project delivery workbench
The additional delivery panels retain the existing browser storage and fixture counts. They include editable example methodology assets (not verified historical engagement assets), an as-is gap register, channel/KMS integration design, scoped work definition and focus-group agreement, review time tracking, exact-text reconciliation with human review, a dependency-driven 16-week forecast, sequential simulated approval, PoC common-plan/evaluator eligibility, and expansion/handover planning. No actual customer connectivity, external LLM semantic comparison, identity validation, or live authorization is implied.

### Excel Center
Download the versioned workbook at `/templates/AI-Ready-Studio-Template.xlsx` (13 input tabs plus instructions), fill only the fields to update, and select the .xlsx in Excel Center. Existing IDs, exact headers, allowed values, numeric/date ranges and duplicate IDs are validated before preview. Blank inputs preserve existing values; formulas and unknown IDs are rejected. Applying a valid preview updates the existing browser store atomically and records an upload history. Manual changes invalidate previous approval; final approvals and PoC scores remain in their dedicated workflow.
Export the selected sheet or the full current results as an actual .xlsx, including recorded quality, benchmark, approvals, PoC, review-time, evidence and activity results. Results are for reporting, not re-import; all processing is performed locally in the browser. No customer data is transmitted.

### Knowledge operations and local demo accounts
The new account gate uses browser-only accounts and session storage. The initial administrator is `admin` / `0000000`, followed by a required password change. New passwords must be 8–128 characters with uppercase, lowercase, digit and special character. Passwords use per-account random salts and PBKDF2-HMAC-SHA256 (600,000 iterations), not plaintext. Account Management supports administrator registration/reset/deletion and individual password changes. This is a demonstration gate, not server authentication or cross-device account management. Do not use actual client data or production credentials here.

Knowledge operations add multi-select pension classification, individual knowledge/source/statement mapping, manually entered legal change impact and linked review creation, terminology, weekly review and escalation, paired golden-set scoring with authoring/validation leakage detection, parsing result correction and security-inheritance policy checks. New register rows and changes persist locally; related manual quality/approval status is reset for edits. Some existing prototype functions remain rule-based rather than executing actual LLM, external law API, parsing or permission-filtered search.

Excel Center now builds a 20-sheet input workbook on download (plus writing guide), dynamically from current records; the seven new registers permit validated new IDs and updates. Select valid references from the current target CSV and retain headers on row 5. The original static workbook is retained for styling and compatibility. Reporting export includes register rows and derived golden-set, review-history and security-inheritance outputs. Test with `node --test tests/*.test.mjs`.

### 중앙 인증 및 공유 워크스페이스
- `/api/studio`는 Vercel 서버에서 Supabase PostgreSQL의 비공개 스키마에 접근합니다. `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `STUDIO_DB_SECRET` 환경 변수가 필요합니다. 서버 비밀값은 저장소 및 브라우저에 포함하지 않습니다.
- 관리자 초기 비밀번호는 운영자에게 별도 전달하는 임시 비밀번호이며 최초 로그인 시 변경합니다. 비밀번호는 개별 솔트가 있는 PBKDF2-HMAC-SHA256 600,000회, 세션 토큰은 SHA-256으로 저장합니다. 세션은 8시간이고 HttpOnly/SameSite 쿠키로 관리됩니다.
- 관리자만 계정을 등록·초기화·삭제합니다. 계정 변경·로그인·워크스페이스 저장은 서버 감사 이력에 남습니다.
- 서버 저장 버튼으로 진단/매뉴얼/검수/협업/Excel 결과와 온톨로지·매뉴얼 편집 초안을 공유합니다. 버전 충돌 시 덮어쓰지 않고 오류를 표시합니다. 기존 브라우저 데이터는 Settings에서 관리자만 명시적으로 불러와 저장할 수 있습니다.
- 기존 미사용 API는 차단합니다. 중앙 저장 기능은 승인 사용자가 공동 편집하는 시연 환경으로, 문서별/부서별 RBAC, SSO, 고객 운영 보안 검증은 별도 필요합니다.
- Supabase 마이그레이션: `supabase/migrations/20261230_studio_central.sql`. 비밀값의 SHA-256 해시와 초기 관리자 비밀번호의 PBKDF2 해시는 별도 보안 절차에서 등록합니다.

### 업무 순서 기반 메뉴 및 대시보드

좌측 메뉴는 착수 → 수집·진단 → 지식관리 → 매뉴얼 표준화 → 현업 검토·품질검증 → 플랫폼 설계·PoC → AI 지식 활용 → Excel 산출물 순서입니다. Dashboard와 각 업무 화면의 이전/다음 버튼은 같은 업무 흐름 정의를 사용하며 병행 업무를 차단하지 않습니다. 진척 지표는 체크리스트, 진단·제외 판정, 대상 매뉴얼 상태, 검수 이력, PoC 상태 및 산출물 진척 등 기존 워크스페이스 기록에서 계산하며, 전체 사업 완료율이나 실제 성능 측정이 아닙니다. 계정 메뉴의 사용자별 비밀번호 변경은 유지하고 계정 등록·초기화는 기존 관리자 권한을 적용합니다. DB 구조 및 저장 데이터 변경은 없습니다.

한글 UI: 좌측 메뉴와 화면 제목, 대시보드 이동 버튼, 업무 안내는 공통 한글 라벨을 사용합니다. 기존 영문 메뉴 식별자, 실행 이력 키, 저장 데이터 및 Excel 입력 형식은 유지됩니다.

### 업무 화면 탭
업무 메뉴의 긴 화면은 세부 업무별 탭으로 분리했습니다. 탭 이동 시 다른 패널을 숨기되 마운트 상태를 유지하므로 편집값·필터·업로드 미리보기는 같은 메뉴 내에서 유지됩니다. 화면에 맞춰 문서 선택 → 상세, 현업 참여 셀 → 응답 목록, 대상 매뉴얼 → 프롬프트, 초안 생성 → 결과, 온톨로지 생성 → 업무 구조로 이동합니다. 기존 서버 저장 방식과 API, 데이터 및 Excel 양식은 변경하지 않았습니다. 데스크톱 탭은 상단에 고정되며 모바일은 가로 스크롤을 지원합니다. 데이터량에 따라 개별 탭은 추가 스크롤이 필요할 수 있습니다.

### 업무별 다중 문서·산출물

업무매뉴얼 표준화 → 표준화 대상에서 업무를 불러온 후 **다중 문서·산출물** 탭을 사용합니다. 동일 업무 또는 다른 업무의 문서 인벤토리에서 최대 20개 원천을 선택하고 발췌·위치·역할을 관리할 수 있습니다. 문장 완전 일치와 기한/승인 표현 차이를 후보로 추출하며 의미 중복·실제 기준 판단은 현업 검토 대상입니다. 지식 ID는 동일 원문의 여러 근거를 보존하며 최대 25개 산출물에 공통 참조할 수 있습니다. 독립 초안 버전과 검토 기록을 유지하고, 원천 변경은 초안 재작성·재검토를 요구합니다. 고객용은 원천 공개 등급일 때만 검토 완료를 기록할 수 있으며 실제 접근제어·전자결재·LLM 기능과는 구분됩니다. 패키지 Excel 양식은 원천 및 산출물 구성 전체 교체 방식으로 검증 후 반영하며, 결과 Excel에도 지식·근거·산출물·상충 기록을 포함합니다. 기존 단일 매뉴얼 및 품질 승인 흐름과 별도의 패키지 관리입니다.

### 실문서 AI 진단 엔진
문서 수집·진단 → AI 문서 진단 엔진. 10개 일괄 파일, Office XML·텍스트 구조 추출, 이미지 OCR 후보 판정, PDF 승인 서버 텍스트 추출(2MB/40페이지). 원문 단위 위치 및 제목·표·이미지/도형 개수(지원 범위)를 표시하고 AI 검색용 위치 보존 청크를 내려받을 수 있습니다. SHA-256 동일 파일 및 문자 3-gram 유사 후보를 구분합니다. 규칙 점수는 구조/메타데이터 적합성 후보이며 의미 정확도, 검색 성능, 법률 검증이 아닙니다. 검토 결과·메타데이터·선택 마스킹 발췌만 명시적 등록 후 중앙 저장되며 원문 바이너리는 저장하지 않습니다. PDF는 기존 PDF.js 텍스트 추출 의존성의 제한된 시연 구현으로, 고객 운영 전 최신 보안 검증이 필요합니다.
선택형 LLM 진단: 서버 환경 변수 STUDIO_DIAGNOSIS_AI_ENABLED=true, STUDIO_DIAGNOSIS_MODEL, OPENAI_API_KEY가 승인되어 설정된 경우만 공개 등급과 사용자 명시적 동의 후 OpenAI API에 마스킹 발췌 최대 12,000자 전송. 기본 비활성, 실제 모델·OCR 미설정. 민감정보 정규식은 후보 탐지이며 완전한 비식별화가 아닙니다. 결과를 업무매뉴얼 다중 원천 자료에서 선택할 수 있고, 전체 및 개별 Excel 결과를 내보낼 수 있습니다.
