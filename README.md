# 루프캣미 - Roof Cat Me

고양이 카페 프로필 관리 웹앱

## 프로젝트 개요
- **이름**: 루프캣미 (Roof Cat Me)
- **목표**: 고양이 카페의 고양이 프로필을 관리하고 고객에게 실시간 정보를 제공하는 웹 애플리케이션
- **주요 기능**:
  - 고양이 프로필 그리드 뷰
  - 품종별 필터링
  - 상세 프로필 모달
  - 실시간 상태 관리 (출근/퇴근, 간식 가능/불가능)
  - 관리자 패널
  - 한국어/영어 다국어 지원

## 현재 구현된 기능

### 고객용 페이지 (/)
- ✅ 고양이 그리드 뷰 (반응형)
- ✅ 품종별 필터 (ALL, Exotic Short Hair, Persian 등)
- ✅ 실시간 상태 표시 (출근/퇴근, 간식 가능/불가능)
- ✅ 고양이 상세 정보 모달
- ✅ 갤러리 기능
- ✅ 한국어/영어 언어 전환
- ✅ QR 코드 지원

### 관리자 페이지 (/admin)
- ✅ 고양이 목록 관리
- ✅ 고양이 추가/수정/삭제
- ✅ 실시간 상태 변경 (출근/퇴근, 간식 가능/불가능)
- ✅ 다국어 정보 입력 (한글/영어)
- ✅ 이미지 URL 관리
- ✅ 갤러리 이미지 추가

## 기능별 API 엔드포인트

### 고양이 관리 API
- `GET /api/cats` - 전체 고양이 목록 조회 (품종 필터 지원)
- `GET /api/cats/:id` - 특정 고양이 상세 정보 조회 (갤러리 포함)
- `POST /api/cats` - 새 고양이 추가
- `PUT /api/cats/:id` - 고양이 정보 수정
- `PATCH /api/cats/:id/status` - 고양이 상태만 빠르게 변경
- `DELETE /api/cats/:id` - 고양이 삭제

### 갤러리 API
- `POST /api/cats/:id/gallery` - 갤러리 이미지 추가
- `DELETE /api/gallery/:id` - 갤러리 이미지 삭제

### 기타 API
- `GET /api/breeds` - 품종 목록 조회

## URLs

### 개발 환경
- **로컬**: http://localhost:3000
- **샌드박스**: https://3000-i605ww9dhxqt2g3vtt0ji-cc2fbc16.sandbox.novita.ai
- **고객 페이지**: `/`
- **관리자 페이지**: `/admin`

### 프로덕션 (배포 후)
- **URL**: 배포 후 업데이트 예정

## 데이터 구조

### cats 테이블
- `id`: 고양이 ID (자동 증가)
- `name_ko`, `name_en`: 이름 (한글/영어)
- `breed`: 품종
- `age`: 나이
- `gender`: 성별
- `personality_ko`, `personality_en`: 성격 (한글/영어)
- `special_notes_ko`, `special_notes_en`: 특이사항 (한글/영어)
- `main_image_url`: 메인 이미지 URL
- `qr_code_url`: QR 코드 URL (선택)
- `birth_date`: 생년월일
- `is_at_work`: 출근 상태 (1: 출근, 0: 퇴근)
- `snack_available`: 간식 가능 (1: 가능, 0: 불가능)
- `created_at`, `updated_at`: 생성/수정 시간

### cat_gallery 테이블
- `id`: 갤러리 ID
- `cat_id`: 고양이 ID (외래키)
- `image_url`: 이미지 URL
- `created_at`: 생성 시간

## 데이터 저장소
- **데이터베이스**: Cloudflare D1 (SQLite 기반)
- **로컬 개발**: `.wrangler/state/v3/d1` (자동 생성)
- **프로덕션**: Cloudflare D1 (배포 시 설정)

## 사용자 가이드

### 고객용 페이지 사용법
1. 메인 페이지에서 모든 고양이를 그리드로 확인
2. 상단 필터 버튼으로 품종별 필터링
3. 우측 상단 언어 버튼으로 한국어/영어 전환
4. 고양이 카드 클릭 시 상세 정보 모달 표시
5. 상태 배지로 출근/퇴근, 간식 가능 여부 확인

### 관리자 페이지 사용법
1. `/admin` 페이지 접속
2. 좌측 목록에서 고양이 선택 또는 "추가" 버튼 클릭
3. 폼에 고양이 정보 입력 (한글/영어 모두 입력)
4. "저장" 버튼으로 저장
5. 목록에서 토글 아이콘으로 빠른 상태 변경
6. 수정/삭제 아이콘으로 관리

## 기술 스택
- **프레임워크**: Hono (TypeScript)
- **런타임**: Cloudflare Workers
- **데이터베이스**: Cloudflare D1 (SQLite)
- **프론트엔드**: Vanilla JavaScript + Tailwind CSS + Font Awesome
- **빌드 도구**: Vite
- **배포 플랫폼**: Cloudflare Pages

## 배포 상태
- **현재 상태**: ✅ 로컬 개발 완료, 테스트 성공
- **다음 단계**: GitHub 푸시 및 Cloudflare Pages 배포

## 로컬 개발 가이드

### 데이터베이스 초기화
```bash
npm run db:reset
```

### 개발 서버 시작
```bash
npm run build
pm2 start ecosystem.config.cjs
```

### 데이터베이스 관리
```bash
npm run db:migrate:local    # 마이그레이션 적용
npm run db:seed             # 테스트 데이터 추가
npm run db:reset            # 초기화 후 마이그레이션 + 시드
```

### 서버 관리
```bash
pm2 list                    # 프로세스 목록
pm2 logs roofcatme --nostream  # 로그 확인
pm2 restart roofcatme       # 재시작
pm2 delete roofcatme        # 중지
```

## 향후 개선 사항
- [ ] 관리자 로그인 인증 시스템 추가
- [ ] 이미지 업로드 기능 (Cloudflare R2 연동)
- [ ] QR 코드 자동 생성 기능
- [ ] 고양이 예약 시스템
- [ ] 방문 기록 통계
- [ ] 모바일 앱 지원

## 마지막 업데이트
2026-01-12
