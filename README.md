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
