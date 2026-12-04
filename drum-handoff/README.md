# 예약 사이트(hyunmusic2016/drum) 세션에 가져갈 내용

출석부 → 정기 수업 자동 반영(장근호 강사님)의 **받는 쪽**입니다. 출석부 쪽은 `supabase/019_drum_sync.sql`.

## 저장소에 넣을 것
1. `drum_attendance_sync.sql` → `supabase/attendance_sync.sql` 로 그대로 추가 (여러 번 실행해도 안전)
2. 버전 v2.5.0 (기능 추가) + CHANGELOG:
   - 정기 수업 표에 출처(source) 칸 추가. 출석부가 넣은 칸은 '출석부:장근호', 손으로 넣은 칸은 비어 있음
   - drum_sync_lessons(): 출석부가 비밀 토큰으로 정기 수업을 맞춤(자기 출처 칸만 넣고 뺌, 겹치면 안 바꾸고 알려 줌, 오늘 예약표도 아직 시작 안 한 칸만 고침)
   - drum_sync_log: 맞춘 기록(관리자만 읽음)
   - drum_lesson_exceptions: 날짜별 예외(출석부 연기·보강한 날 정기 수업 빼기, 보강 날짜·시간에 수업 넣기). drum_apply_today_lessons()가 오늘 예약표를 만들 때 적용
3. 화면 코드(admin.js·app.js)는 바꿀 필요 없음. admin.js 정기 수업 저장(upsert label)은 source 칸을 건드리지 않음.
   - 관리자 화면에서 출석부가 넣은 칸을 끄면 지워지지만, 다음 동기화 때 다시 들어옴(출석부가 기준).

## 바뀌는 DB (drum_ 표만)
- `drum_sync_lessons`의 p_room: 출석부 설정 room(지금 'band' = 합주실). 방을 바꾸면 다른 방의 자기 칸·오늘 예약표 칸은 지움
- `drum_lesson_slots.source text` (새 칸, 기존 줄은 null = 손으로 넣은 수업)
- `drum_sync_sources` (출처·토큰 해시·마지막 순번, RLS 정책 없음 = 아무도 직접 못 읽음)
- `drum_sync_log` (결과 기록, 90일 보관, drum 관리자만 읽기)
- `drum_lesson_exceptions` (day·room·slot·source·kind off/on, 출석부 출처 것만, 30일 지난 것은 지움, drum 관리자만 읽기)
- `drum_apply_today_lessons()` 다시 정의(이름·권한 같음): 오늘 요일 정기 수업 − 그날 off 예외(같은 출처 칸만) + 그날 on 예외
- `drum_sync_lessons`의 p_exc: 오늘 이후 예외 전체 목록(받을 때마다 자기 출처 예외를 통째로 바꿈), 오늘 것은 오늘 예약표에도 바로 반영
- `drum_sync_lessons(...)` security definer, anon 실행 가능하지만 토큰 해시가 맞아야 함
  - 손으로 넣은 칸·다른 출처 칸은 (합주실이든 드럼연습실이든) 바꾸지 않음
  - 오늘 예약표: drum_lesson_applied 에 오늘이 있을 때만, 지금 시각 뒤의 칸만. 넣을 때 손님 예약이 있으면 안 넣음, 뺄 때는 이름이 '수업'인 칸만 지움
