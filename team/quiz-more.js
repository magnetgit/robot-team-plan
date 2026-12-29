/* 시험 문제 은행 2 (site/team/quiz-more.js). quiz-bank.js 다음에 읽혀 항목마다 문제를 더한다.
   이름·연락처·로봇 주소·키는 넣지 않는다(공개 페이지).
   한 줄이 한 문제이고 칸은 ¦ 로 나눈다. ## 뒤는 보여 줄 코드이고 줄 바꿈은 \n 으로 적는다.
     고르기      단계¦문제##코드¦정답¦오답¦오답¦오답¦풀이        (보기 순서는 뽑을 때 섞인다)
     맞다/아니다  단계¦?¦문장¦1 또는 0¦풀이
     순서        단계¦>¦문제¦처음 » 다음 » 끝¦풀이
     직접 입력    단계¦=¦문제¦답 ;; 다른 답¦풀이¦채점(1 SQL, 2 파이썬·JS, 비움)¦____ 가 든 틀      (3·4단계에만)
   고르기의 마지막 칸 py, sql:, pg: 는 시험용 검산 표시다. 화면에는 나오지 않는다. */
(() => {
const nl = s => s.replace(/\\n/g, "\n");
const read = txt => txt.split("\n").map(s => s.trim()).filter(Boolean).map(line => {
  const f = line.split("¦"), lv = +f[0];
  if (f[1] === "?") return {lv, q:"[맞다/아니다] " + f[2], c:["맞다", "아니다"], a:f[3] === "1" ? 0 : 1, why:f[4]};
  if (f[1] === ">") return {lv, q:"[순서 맞추기] " + f[2], ord:f[3].split(" » "), a:1, why:f[4]};
  if (f[1] === "=") return {lv, q:(f[6] ? "[빈칸 채우기] " : "[직접 입력] ") + f[2], ans:f[3].split(" ;; "), a:1, why:f[4], ...(f[5] ? {sql:+f[5]} : {}), ...(f[6] ? {tpl:nl(f[6])} : {})};
  const [q, code] = f[1].split("##");
  return {lv, q, c:f.slice(2, 6).map(nl), a:0, why:f[6], ...(code ? {code:nl(code)} : {}), ...(f[7] ? {v:{chk:f[7]}} : {})};
});
const M = {};

M.sql = read(String.raw`
1¦표의 가로 한 줄을 부르는 말은?¦로우(행)¦컬럼(열)¦스키마¦도메인¦세로는 컬럼, 가로는 로우입니다.
1¦데이터베이스를 관리하는 프로그램(MariaDB, PostgreSQL 등)을 통틀어 부르는 말은?¦DBMS¦API¦IDE¦HTTP¦DataBase Management System의 줄임말입니다.
1¦표에서 앞의 5줄만 보려면 끝에 무엇을 붙이나요? (MariaDB)¦limit 5¦top 5¦first 5¦rows 5¦TOP은 SQL Server에서 select 바로 뒤에 씁니다.
1¦sal이 1000이 아닌 줄을 찾는 조건은?¦sal <> 1000¦sal =! 1000¦sal not 1000¦sal >< 1000¦<> 와 != 는 같은 뜻입니다.
1¦두 조건을 모두 만족하는 줄만 고를 때 쓰는 낱말은?¦and¦or¦not¦union¦or는 하나만 맞아도 됩니다.
1¦글자를 모두 대문자로 바꾸는 함수는?¦upper¦lower¦length¦trim¦lower는 소문자, length는 길이, trim은 앞뒤 빈칸 지우기입니다.
1¦length('robot')의 결과는?¦5¦4¦6¦1¦글자 수를 셉니다.¦sql:select length('robot')
1¦SQL 문장에서 글자 값을 감싸는 기호는?¦작은따옴표 ' '¦대괄호 [ ]¦중괄호 { }¦샵 # #¦숫자는 감싸지 않고 글자와 날짜는 작은따옴표로 감쌉니다.
1¦표의 칸 이름과 자료형을 보는 명령은? (MariaDB)¦desc emp¦show emp¦view emp¦list emp¦describe의 줄임말입니다. 정렬의 desc와는 다릅니다.
1¦지금 있는 표의 목록을 보는 명령은? (MariaDB)¦show tables¦list tables¦select tables¦view tables¦데이터베이스 목록은 show databases입니다.
1¦날짜와 시각을 함께 담는 자료형은?¦datetime¦varchar¦int¦boolean¦날짜만이면 date입니다.
1¦?¦한 표에는 기본키(PK)를 하나만 둘 수 있다.¦1¦여러 칸을 묶은 기본키도 하나로 셉니다.
1¦?¦select는 표의 내용을 바꾸지 않는다.¦1¦읽기만 합니다. 바꾸는 것은 insert, update, delete입니다.
1¦?¦SQL의 명령어는 반드시 대문자로 써야 한다.¦0¦select도 SELECT도 됩니다. 글자 값의 대소문자는 구별될 수 있습니다.
1¦급여가 비어 있으면 0으로 바꿔 보여 주는 함수는? (표준)¦coalesce(sal, 0)¦zero(sal)¦isempty(sal, 0)¦default(sal)¦Oracle의 nvl, MariaDB의 ifnull과 같은 일을 합니다.
1¦DB에 새 사용자를 만들고 권한을 주는 일은 어떤 갈래인가요?¦DCL¦DQL¦DML¦TCL¦grant와 revoke가 DCL입니다.
2¦select 10 / 0 처럼 0으로 나누는 것을 피하려고 자주 쓰는 식은?¦nullif(b, 0)로 나눈다¦b + 1로 나눈다¦round로 감싼다¦distinct를 붙인다¦b가 0이면 NULL이 되어 오류 대신 NULL이 나옵니다.
2¦concat('a', 'b', 'c')의 결과는?¦abc¦a b c¦a,b,c¦c¦글자를 차례로 이어 붙입니다.¦sql:select 'a'||'b'||'c'
2¦급여 등급을 '높음/보통'으로 나눠 새 칸으로 보여 주려면?¦case when sal >= 3000 then '높음' else '보통' end¦if sal >= 3000 '높음' else '보통'¦switch(sal, '높음', '보통')¦where sal >= 3000 then '높음'¦case는 줄마다 조건을 보고 값을 고릅니다.
2¦같은 급여이면 이름순으로 정렬하려면?¦order by sal desc, ename¦order by sal desc and ename¦order by (sal, ename) desc¦group by sal, ename¦앞의 기준이 같을 때만 뒤의 기준을 봅니다.
2¦not between 1000 and 2000 에 들어가는 값은?¦999¦1000¦1500¦2000¦양 끝을 포함한 범위의 바깥입니다.¦sql:select x from (select 999 x union select 1000 union select 1500 union select 2000) where x not between 1000 and 2000
2¦auto_increment를 붙인 칸은 어떻게 되나요?¦값을 안 적으면 번호가 하나씩 늘어난다¦지울 때마다 번호가 당겨진다¦값이 날짜로 채워진다¦한 번만 넣을 수 있다¦지운 번호는 다시 쓰지 않아 중간이 빌 수 있습니다.
2¦unique 제약과 기본키의 다른 점은?¦unique는 NULL을 허락한다¦unique는 겹쳐도 된다¦unique는 표마다 하나다¦unique는 숫자에만 쓴다¦기본키는 NULL이 안 되고 표마다 하나입니다.
2¦check (sal >= 0) 제약이 하는 일은?¦음수 급여가 들어오지 못하게 막는다¦음수를 0으로 바꿔 넣는다¦음수인 줄을 찾아 준다¦음수를 넣으면 지운다¦조건에 맞지 않는 값은 오류로 막습니다.
2¦칸에 default 0을 정해 두면?¦값을 안 적고 넣을 때 0이 들어간다¦항상 0으로 바뀐다¦NULL을 직접 넣어도 0이 된다¦0은 넣을 수 없다¦NULL을 직접 적으면 NULL이 들어갑니다.
2¦사원 표에 별명을 붙이는 까닭으로 가장 알맞은 것은?¦어느 표의 칸인지 짧게 가리키려고¦표의 이름을 실제로 바꾸려고¦조회를 저장해 두려고¦줄 수를 줄이려고¦from emp e 라고 쓰면 e.deptno처럼 짧게 씁니다.
2¦부서 표에는 있지만 사원이 없는 부서까지 보려면? (emp가 왼쪽)¦right join¦inner join¦cross join¦self join¦오른쪽(dept)의 줄을 모두 남깁니다.
2¦?¦group by에 적은 칸은 select에 꼭 적어야 한다.¦0¦적지 않아도 됩니다. 반대로 select의 보통 칸은 group by에 있어야 합니다.
2¦?¦max 함수는 글자 칸에도 쓸 수 있다.¦1¦사전 순서로 가장 뒤인 값을 돌려줍니다.
2¦?¦order by를 쓰지 않으면 언제나 넣은 순서대로 나온다.¦0¦순서는 보장되지 않습니다. 순서가 필요하면 order by를 씁니다.
2¦update emp set sal = sal * 1.1 where deptno = 10 의 뜻은?¦10번 부서의 급여를 10% 올린다¦모두의 급여를 10% 올린다¦10번 부서의 급여를 1.1로 만든다¦급여가 10인 사람을 찾는다¦지금 값에 1.1을 곱해 다시 넣습니다.
2¦>¦PC방 요금 DB처럼 새 DB를 만드는 순서대로 고르세요.¦요구사항 모으기 » 표와 관계 정하기 » create table » insert로 자료 넣기 » select로 확인¦모양을 먼저 정해야 나중에 고칠 일이 적습니다.
3¦사원 이름과 관리자 이름을 함께 보는 조인 조건은? (e는 사원, m은 관리자)¦e.mgr = m.empno¦e.empno = m.empno¦e.mgr = m.mgr¦e.empno = m.mgr¦사원의 mgr에 적힌 번호가 관리자의 empno입니다.
3¦부서마다 급여 합계를 내되 사원 줄은 그대로 두고 싶을 때 쓰는 것은?¦sum(sal) over (partition by deptno)¦sum(sal) group by deptno¦sum(sal) having deptno¦sum(distinct sal)¦윈도우 함수는 줄을 합치지 않고 옆에 값을 붙입니다.
3¦with 절(CTE)을 쓰는 까닭으로 알맞은 것은?¦복잡한 조회를 이름 붙인 조각으로 나누려고¦표를 영구히 저장하려고¦권한을 나눠 주려고¦한 번 만든 결과를 다음 접속 때도 쓰려고¦그 문장 안에서만 쓰는 임시 이름입니다.
3¦인덱스가 있어도 쓰이기 어려운 조건은?¦where upper(ename) = 'KING'¦where ename = 'KING'¦where empno = 7839¦where ename like 'KI%'¦칸을 함수로 감싸면 저장된 값 순서를 그대로 쓸 수 없습니다.
3¦like '%KING' 이 인덱스를 잘 쓰지 못하는 까닭은?¦앞 글자를 몰라 순서대로 찾아갈 수 없어서¦%는 글자가 아니라서¦%가 앞에 있으면 대소문자를 구별하지 못해서¦너무 짧은 글이라서¦사전에서 끝 글자만 알고 낱말을 찾는 것과 같습니다.
3¦같은 자료를 두 사람이 동시에 고칠 때 한쪽이 기다리게 하는 장치는?¦잠금(lock)¦뷰(view)¦별명(alias)¦정규화¦먼저 고친 쪽이 commit이나 rollback 해야 풀립니다.
3¦서로 상대의 잠금이 풀리기를 기다려 둘 다 멈춘 상태는?¦교착 상태(deadlock)¦정규화¦캐시 적중¦고아 레코드¦DB가 한쪽을 취소해 풀어 줍니다. 표를 늘 같은 순서로 고치면 줄어듭니다.
3¦explain을 조회 앞에 붙이면?¦DB가 어떻게 찾을지 계획을 보여 준다¦결과를 설명 글로 바꾼다¦조회를 저장한다¦오류를 고쳐 준다¦인덱스를 쓰는지, 표를 모두 읽는지 볼 수 있습니다.
3¦사원이 한 명도 없는 부서를 찾는 조회로 맞는 것은?¦left join 뒤 where e.empno is null¦inner join 뒤 where e.empno is null¦left join 뒤 where e.empno = 0¦group by 뒤 having count(*) = 0¦짝이 없으면 오른쪽 칸이 NULL입니다. inner join에서는 짝 없는 줄이 이미 빠졌습니다.
3¦전화번호를 숫자(int) 칸에 넣으면 생기는 문제는?¦앞의 0이 사라진다¦저장이 안 된다¦정렬할 수 없다¦줄이 두 번 들어간다¦계산할 값이 아니면 글자로 둡니다.
3¦?¦뷰를 만들면 원래 표의 자료가 한 벌 더 저장된다.¦0¦조회 문장만 저장하고 볼 때마다 원래 표를 읽습니다.
3¦?¦트랜잭션을 rollback 하면 auto_increment 번호도 항상 되돌아간다.¦0¦번호는 되돌아가지 않아 중간이 빌 수 있습니다.
3¦?¦외래키가 있으면 부서 표에 없는 부서번호를 사원 표에 넣을 수 없다.¦1¦참조 무결성이라고 합니다. 비워 두는 것(NULL)은 됩니다.
3¦=¦직업(job)이 'CLERK'이거나 'MANAGER'인 줄을 고르세요.¦in¦여러 값 가운데 하나와 같은지 봅니다.¦1¦select * from emp where job ____ ('CLERK', 'MANAGER')
3¦=¦왼쪽 표의 줄을 모두 남기는 조인으로 채우세요.¦left join ;; left outer join¦짝이 없으면 오른쪽 칸이 NULL입니다.¦1¦select d.dname, e.ename from dept d ____ emp e on d.deptno = e.deptno
3¦=¦급여가 3000 이상이면 '높음'이 나오게 채우세요.¦then¦case when 조건 then 값 else 값 end 입니다.¦1¦select case when sal >= 3000 ____ '높음' else '보통' end from emp
3¦=¦표에 줄을 넣는 문장을 채우세요.¦values¦칸 이름 순서대로 값을 적습니다.¦1¦insert into dept (deptno, dname) ____ (60, '기획부')
3¦=¦겹치지 않는 직업의 수를 세세요.¦distinct¦distinct를 넣어야 같은 직업을 한 번만 셉니다.¦1¦select count(____ job) from emp
4¦=¦emp 표에서 급여(sal)가 많은 3명의 ename을 조회하세요. (MariaDB)¦select ename from emp order by sal desc limit 3¦정렬한 뒤 앞의 3줄만 가져옵니다.¦1
4¦=¦emp 표에서 직업(job)마다 가장 적은 급여(sal)를 구하세요. (직업, 최소 급여 순서)¦select job, min(sal) from emp group by job¦직업으로 묶고 min을 씁니다.¦1
4¦=¦emp 표에서 이름(ename)에 A가 들어가는 사원의 ename을 조회하세요.¦select ename from emp where ename like '%A%'¦앞뒤에 모두 %를 붙입니다.¦1
4¦=¦emp 표에서 커미션(comm)이 있는 사원의 수를 구하세요. (NULL은 빼고)¦select count(comm) from emp ;; select count(*) from emp where comm is not null¦count(칸)은 NULL을 세지 않습니다.¦1
4¦=¦emp 표에서 부서번호(deptno)가 10이 아닌 사원의 ename을 조회하세요.¦select ename from emp where deptno <> 10 ;; select ename from emp where deptno != 10 ;; select ename from emp where not deptno = 10¦부서가 NULL인 사원은 이 결과에 나오지 않습니다.¦1
4¦=¦emp 표에서 평균 급여(sal)를 소수 첫째 자리까지 반올림해 구하세요.¦select round(avg(sal), 1) from emp¦round의 두 번째 값이 남길 자리 수입니다.¦1
4¦=¦emp 표의 comm 칸을 없애세요.¦alter table emp drop column comm ;; alter table emp drop comm¦표의 모양을 바꾸는 일이라 alter table입니다.¦1
4¦=¦emp 표의 deptno 칸에 idx_dept라는 인덱스를 만드세요.¦create index idx_dept on emp(deptno)¦자주 찾는 조건의 칸에 만듭니다.¦1
4¦=¦30번 부서 사원의 ename, sal을 보여 주는 뷰 v30을 만드세요.¦create view v30 as select ename, sal from emp where deptno = 30¦뷰는 as 뒤의 조회를 저장합니다.¦1
4¦=¦kim이라는 사용자에게 emp 표를 읽을 권한을 주세요.¦grant select on emp to kim¦거둘 때는 revoke select on emp from kim입니다.¦1
4¦=¦emp 표에서 급여(sal)가 부서번호 30의 최고 급여보다 많은 사원의 ename을 조회하세요. (max 서브쿼리)¦select ename from emp where sal > (select max(sal) from emp where deptno = 30)¦sal > all(...)로도 쓸 수 있습니다.¦1
4¦=¦dept에는 있고 emp에는 없는 deptno를 조회하세요. (not in 사용, emp의 deptno에 NULL 없음)¦select deptno from dept where deptno not in (select deptno from emp)¦emp 쪽에 NULL이 있으면 결과가 비게 되니 조심합니다.¦1
4¦=¦rcy라는 데이터베이스를 만드세요.¦create database rcy¦그다음 use rcy로 들어갑니다. (MariaDB)¦1
4¦아래 조회에서 KING이 두 번 나오는 까닭으로 알맞은 것은?##select e.ename, p.name\nfrom emp e join project p on e.empno = p.empno;¦KING이 맡은 프로젝트가 두 개라서¦KING이 emp에 두 번 있어야만 해서¦join이 잘못돼서¦order by가 없어서¦짝이 맞는 줄마다 한 줄씩 나옵니다. 1:N 관계에서 자연스러운 결과입니다.
4¦사원 수를 세려고 프로젝트 표와 조인한 뒤 count(*)를 했더니 실제보다 많습니다. 고치는 방법은?¦count(distinct e.empno)로 센다¦count(*) - 1을 한다¦left join으로 바꾸고 count(*)를 그대로 쓴다¦left join으로 바꾼다¦조인으로 같은 사원이 여러 줄이 되어서 생긴 일입니다.
`);

M.sqld = read(String.raw`
1¦[모델링] 현실 세계를 일정한 형식으로 옮겨 그리는 모델링의 특징 세 가지는?¦추상화, 단순화, 명확화¦복잡화, 구체화, 자동화¦중복화, 분산화, 암호화¦정규화, 색인화, 집계화¦필요한 것만 남기고(추상화), 쉽게(단순화), 누구나 같게 이해하도록(명확화) 합니다.
1¦[모델링] 외부 스키마가 바뀌지 않게 하면서 개념 스키마를 고칠 수 있는 성질은?¦논리적 데이터 독립성¦물리적 데이터 독립성¦참조 무결성¦도메인 무결성¦저장 방법(내부 스키마)이 바뀌어도 개념 스키마가 그대로인 것은 물리적 독립성입니다.
1¦[모델링] 엔터티 안의 실제 값 하나하나(예: 사원 KING의 줄)를 부르는 말은?¦인스턴스¦도메인¦속성¦관계명¦엔터티는 인스턴스의 모임입니다.
1¦[모델링] 엔터티 이름을 짓는 방법으로 가장 적절하지 않은 것은?¦업무 담당자마다 다른 약어로 짓는다¦업무에서 실제로 쓰는 말로 짓는다¦뜻이 겹치지 않게 유일하게 짓는다¦단수 명사로 짓는다¦약어는 되도록 쓰지 않습니다. 모두가 같은 뜻으로 읽어야 합니다.
1¦[모델링] 사원번호와 주민번호처럼 둘 다 사원을 구분할 수 있을 때, 대표로 고르지 않은 쪽은?¦보조식별자¦주식별자¦외부식별자¦복합식별자¦대표로 고른 것이 주식별자입니다.
1¦[모델링] 속성의 특성에 따른 분류가 아닌 것은?¦외래속성¦기본속성¦설계속성¦파생속성¦기본(업무에서 온 것), 설계(코드·일련번호처럼 만든 것), 파생(계산한 것)입니다.
1¦[모델링] '고객은 주문을 하지 않을 수도 있다'를 나타내는 것은?¦선택적 참여¦필수적 참여¦식별 관계¦다대다 관계¦꼭 있어야 하면 필수 참여입니다.
1¦[기본] 컬럼 수는 5개, 로우 수는 20개인 표에서 WHERE로 3줄만 고르는 연산은 관계 대수의 무엇인가요?¦셀렉션(selection)¦프로젝션(projection)¦조인(join)¦디비전(division)¦줄을 고르는 것이 셀렉션, 칸을 고르는 것이 프로젝션입니다.
1¦[기본] SELECT ALL과 SELECT의 차이는?¦없다. ALL이 기본이다¦ALL은 겹치는 줄을 없앤다¦ALL은 NULL을 뺀다¦ALL은 모든 표를 읽는다¦겹침을 없애는 것은 DISTINCT입니다.
1¦[기본] SELECT DISTINCT DEPTNO, JOB FROM EMP 는 무엇을 기준으로 겹침을 없애나요?¦DEPTNO와 JOB의 조합¦DEPTNO만¦JOB만¦기본키¦DISTINCT는 뒤에 적은 모든 칸을 묶어서 봅니다.
1¦[기본] 산술 연산자 가운데 가장 먼저 계산되는 것은?¦괄호 ( )¦곱셈 *¦덧셈 +¦나눗셈 /¦괄호, 곱셈·나눗셈, 덧셈·뺄셈 순서입니다.
1¦[기본] SELECT 2 + 3 * 4 FROM DUAL 의 결과는?¦14¦20¦24¦9¦곱셈을 먼저 합니다.¦pg:select 2 + 3 * 4
1¦[기본] Oracle의 DUAL에 대한 설명으로 맞는 것은?¦한 줄 한 칸짜리 연습용 표¦두 표를 잇는 명령¦백업용 표¦줄 번호를 주는 칸¦표 없이 계산이나 함수 결과를 볼 때 씁니다.
1¦[기본] CHAR(5)에 'AB'를 넣었을 때 저장되는 모양은? (Oracle)¦뒤에 빈칸 3개가 채워진다¦AB만 저장된다¦앞에 0이 채워진다¦오류가 난다¦고정 길이라 빈칸으로 채웁니다. VARCHAR2는 넣은 만큼만 저장합니다.
1¦[관리] COMMIT의 효과로 맞는 것은?¦다른 사용자도 바뀐 값을 볼 수 있다¦이전 값으로 돌아간다¦표의 구조가 지워진다¦권한이 거두어진다¦확정된 뒤에는 ROLLBACK으로 되돌릴 수 없습니다.
1¦[관리] 표의 이름을 바꾸는 Oracle 명령은?¦RENAME EMP TO EMP2¦MODIFY EMP TO EMP2¦CHANGE EMP EMP2¦UPDATE EMP NAME EMP2¦ALTER TABLE EMP RENAME TO EMP2로도 됩니다.
1¦[기본] LOWER('SQL')과 LENGTH('SQL')의 결과를 차례로 적으면?¦sql, 3¦SQL, 3¦sql, 1¦Sql, 3¦LOWER는 소문자, LENGTH는 글자 수입니다.¦pg:select lower('SQL')||', '||length('SQL')
1¦[기본] MOD(17, 5)의 결과는?¦2¦3¦3.4¦12¦나눈 나머지입니다.¦pg:select mod(17,5)
2¦[모델링] 다대다(M:N) 관계를 논리 모델에서 푸는 방법은?¦두 엔터티 사이에 교차 엔터티를 만든다¦한쪽 엔터티를 지운다¦두 엔터티의 주식별자를 같게 만든다¦관계명을 두 번 적는다¦수강처럼 두 주식별자를 물려받는 엔터티가 생깁니다.
2¦[모델링] 한 엔터티에 전화번호1, 전화번호2, 전화번호3 칸이 있습니다. 어긋난 규칙은?¦제1정규형¦제2정규형¦제3정규형¦BCNF¦같은 뜻의 속성이 되풀이됩니다. 1:M으로 나눠야 합니다.
2¦[모델링] 모든 결정자가 후보키여야 한다는 정규형은?¦BCNF¦제1정규형¦제2정규형¦제4정규형¦제3정규형을 더 엄격하게 한 것입니다.
2¦[모델링] 식별자 관계로만 계속 이으면 생기기 쉬운 문제는?¦자식의 주식별자 칸이 자꾸 늘어난다¦부모의 줄이 사라진다¦조인을 전혀 할 수 없게 된다¦NULL이 늘어난다¦조인 조건이 길어지고 SQL이 복잡해집니다.
2¦[모델링] 비식별자 관계로만 이으면 생기기 쉬운 문제는?¦부모의 속성을 보려고 조인이 많아진다¦주식별자가 너무 길어진다¦중복 줄이 저절로 지워진다¦자식을 만들 수 없다¦먼 조상의 값을 알려면 중간 표를 차례로 거쳐야 합니다.
2¦[모델링] NULL을 허락하는 '할인금액' 속성으로 '주문금액 - 할인금액'을 계산할 때 주의할 점은?¦할인금액이 NULL이면 결과도 NULL이 된다¦NULL은 0으로 계산된다¦할인금액이 0으로 바뀌어 주문금액이 그대로 나온다¦주문금액이 0이 된다¦NVL(할인금액, 0)처럼 바꿔서 계산합니다.
2¦[기본] 단일행 함수에 대한 설명으로 가장 적절하지 않은 것은?¦여러 줄을 받아 한 값으로 줄인다¦줄마다 결과를 하나씩 준다¦SELECT, WHERE, ORDER BY에 쓸 수 있다¦함수 안에 함수를 넣을 수 있다¦여러 줄을 한 값으로 줄이는 것은 다중행(집계) 함수입니다.
2¦[기본] 아래 문장의 결과는? (Oracle)##SELECT CEIL(3.1), FLOOR(3.9) FROM DUAL;¦4, 3¦3, 3¦4, 4¦3, 4¦CEIL은 올림, FLOOR는 내림입니다.¦pg:select ceil(3.1)||', '||floor(3.9)
2¦[기본] INSTR('DATABASE', 'A', 3)의 결과는? (Oracle)¦4¦2¦6¦0¦세 번째 자리부터 찾아 처음 만나는 A의 자리입니다. D-A-T-A라서 4입니다.
2¦[기본] REPLACE('AABBCC', 'BB', '')의 결과는?¦AACC¦AABBCC¦AA CC¦NULL¦찾은 글자를 빈 글자로 바꾸니 사라집니다.¦pg:select replace('AABBCC','BB','')
2¦[기본] LPAD('7', 3, '0')의 결과는?¦007¦700¦7¦0007¦왼쪽을 0으로 채워 세 자리를 만듭니다.¦pg:select lpad('7',3,'0')
2¦[기본] LTRIM('xxSQLxx', 'x')의 결과는?¦SQLxx¦xxSQL¦SQL¦xSQLxx¦왼쪽의 x만 이어진 만큼 지웁니다.¦pg:select ltrim('xxSQLxx','x')
2¦[기본] Oracle에서 날짜에 1을 더하면?¦하루 뒤¦한 시간 뒤¦한 달 뒤¦1초 뒤¦한 시간은 1/24, 1분은 1/24/60을 더합니다.
2¦[기본] SYSDATE + 1/24/60 * 30 은 언제인가요? (Oracle)¦30분 뒤¦30초 뒤¦30시간 뒤¦30일 뒤¦1/24/60이 1분이라 30을 곱하면 30분입니다.
2¦[기본] TO_CHAR(날짜, 'YYYY-MM-DD')가 하는 일은?¦날짜를 정한 모양의 글자로 바꾼다¦글자를 날짜로 바꾼다¦날짜를 숫자로 바꾼다¦오늘 날짜를 준다¦글자를 날짜로 바꾸는 것은 TO_DATE입니다.
2¦[기본] 숫자 칸을 글자 '100'과 견줄 때 DB가 알아서 형을 바꾸는 것을 무엇이라 하나요?¦암시적 형 변환¦명시적 형 변환¦정규화¦캐스케이드¦인덱스를 못 쓰게 될 수 있어 TO_NUMBER처럼 직접 바꾸는 편이 안전합니다.
2¦[기본] 아래 조회의 결과는 몇 줄인가요?##EMP : (DEPTNO, JOB) = (10,A), (10,A), (10,B), (20,A)\n\nSELECT DEPTNO, JOB, COUNT(*) FROM EMP\nGROUP BY DEPTNO, JOB;¦3¦4¦2¦1¦(10,A), (10,B), (20,A) 세 묶음입니다.¦pg:select count(*) from (select d,j from (values (10,'A'),(10,'A'),(10,'B'),(20,'A')) e(d,j) group by d,j) q
2¦[기본] ORDER BY 2 DESC, 1 의 뜻은?¦둘째 칸 내림차순, 같으면 첫째 칸 오름차순¦두 줄만 거꾸로 보여 준다¦첫째 칸 내림차순, 같으면 둘째 칸¦둘 다 내림차순¦숫자는 SELECT에 적은 칸의 순서입니다. DESC는 바로 앞의 것에만 걸립니다.
2¦[기본] USING (DEPTNO)로 조인할 때 오류가 나는 것은? (Oracle)¦SELECT E.DEPTNO¦SELECT DEPTNO¦SELECT E.ENAME¦SELECT D.DNAME¦USING에 쓴 칸에는 표 이름이나 별명을 붙일 수 없습니다.
2¦[기본] 비등가 조인(Non-Equi Join)의 예로 맞는 것은?¦E.SAL BETWEEN S.LOSAL AND S.HISAL¦E.DEPTNO = D.DEPTNO¦E.MGR = M.EMPNO¦E.EMPNO = P.EMPNO¦= 이 아닌 조건으로 잇습니다. 급여 등급표가 대표적입니다.
2¦[기본] FULL OUTER JOIN의 결과와 같은 것은?¦LEFT와 RIGHT OUTER JOIN 결과의 UNION¦INNER JOIN 두 번의 UNION ALL¦CROSS JOIN의 DISTINCT¦LEFT OUTER JOIN 두 번의 INTERSECT¦양쪽의 짝 없는 줄까지 모두 나옵니다.
2¦[관리] 이미 있는 칸의 자료형을 바꾸는 Oracle 명령은?¦ALTER TABLE EMP MODIFY (SAL NUMBER(10))¦ALTER TABLE EMP CHANGE SAL NUMBER(10)¦UPDATE TABLE EMP SAL NUMBER(10)¦ALTER COLUMN EMP.SAL NUMBER(10)¦SQL Server는 ALTER TABLE EMP ALTER COLUMN SAL … 입니다.
2¦[관리] INSERT INTO T (C1) VALUES (1) 에서 적지 않은 C2 칸은? (DEFAULT와 제약 없음)¦NULL이 들어간다¦0이 들어간다¦오류가 난다¦빈칸 글자가 들어간다¦C2가 NOT NULL이면 오류가 납니다.
3¦[활용] FROM 절에 쓰는 서브쿼리를 부르는 말은?¦인라인 뷰¦스칼라 서브쿼리¦연관 서브쿼리¦중첩 뷰¦SELECT 절에 써서 값 하나를 주는 것은 스칼라 서브쿼리입니다.
3¦[활용] 단일행 비교 연산자(=)와 함께 쓴 서브쿼리가 두 줄을 돌려주면?¦오류가 난다¦첫 줄만 쓴다¦NULL이 된다¦두 줄 모두와 견준다¦여러 줄이면 IN, ANY, ALL 같은 다중행 연산자를 씁니다.
3¦[활용] (DEPTNO, SAL) IN (SELECT DEPTNO, MAX(SAL) FROM EMP GROUP BY DEPTNO)는 어떤 서브쿼리인가요?¦다중 칼럼 서브쿼리¦스칼라 서브쿼리¦단일행 서브쿼리¦인라인 뷰¦칸 두 개를 짝으로 견줍니다. SQL Server에서는 이 꼴을 지원하지 않습니다.
3¦[활용] 뷰(View)의 장점이 아닌 것은?¦원래 표보다 항상 빠르다¦표 구조가 바뀌어도 응용 프로그램을 덜 고친다¦복잡한 질의를 단순하게 쓴다¦숨길 칸을 빼고 보여 준다¦독립성, 편리성, 보안성이 장점입니다. 속도는 원래 질의에 달려 있습니다.
3¦[활용] 아래 결과의 줄 수는?##A : 1, 2, 2, 3      B : 2, 3, 3, 4\n\nSELECT C1 FROM A\nINTERSECT\nSELECT C1 FROM B;¦2¦3¦4¦1¦양쪽에 다 있는 값을 겹치지 않게 남기니 2와 3입니다.¦pg:select count(*) from (select * from (values (1),(2),(2),(3)) a intersect select * from (values (2),(3),(3),(4)) b) q
3¦[활용] FIRST_VALUE(ENAME) OVER (PARTITION BY DEPTNO ORDER BY SAL DESC)가 주는 값은?¦그 부서에서 급여가 가장 많은 사원의 이름¦그 부서에서 급여가 가장 적은 사원의 이름¦전체에서 이름이 가장 앞선 사원¦자기 자신의 이름¦묶음 안에서 정렬한 첫 줄의 값입니다.
3¦[활용] LEAD(SAL) OVER (ORDER BY HIREDATE)가 주는 값은?¦다음에 입사한 사원의 급여¦바로 전에 입사한 사원의 급여¦가장 먼저 입사한 사원의 급여¦지금까지의 급여 합계¦LAG은 앞줄, LEAD는 뒷줄입니다.
3¦[활용] SUM(SAL) OVER (PARTITION BY DEPTNO)와 GROUP BY DEPTNO의 SUM(SAL)이 다른 점은?¦앞의 것은 사원 줄이 그대로 남는다¦앞의 것은 NULL도 더한다¦앞의 것은 부서를 나누지 않는다¦합계 값이 서로 다르다¦합계 값은 같고 줄 수가 다릅니다.
3¦[활용] PARTITION BY를 빼면 윈도우 함수의 범위는?¦전체 줄이 한 묶음¦줄마다 한 묶음¦오류가 난다¦기본키마다 한 묶음¦묶음을 나누지 않고 모두 함께 봅니다.
3¦[활용] SQL Server에서 급여 상위 3명을 뽑는 문장으로 맞는 것은?¦SELECT TOP(3) ENAME FROM EMP ORDER BY SAL DESC¦SELECT ENAME FROM EMP WHERE ROWNUM <= 3¦SELECT ENAME FROM EMP LIMIT 3 ORDER BY SAL¦SELECT FIRST 3 ENAME FROM EMP¦TOP은 ORDER BY로 정렬한 뒤 앞에서 자릅니다.
3¦[활용] OFFSET 5 ROWS FETCH NEXT 5 ROWS ONLY가 가져오는 줄은?¦6번째부터 10번째¦1번째부터 5번째¦5번째부터 9번째¦마지막 5줄¦5줄을 건너뛰고 다음 5줄을 가져옵니다.¦pg:select min(x)||'번째부터 '||max(x)||'번째' from (select x from generate_series(1,20) x order by x offset 5 rows fetch next 5 rows only) q
3¦[활용] 계층형 질의의 LEVEL 값이 1인 줄은? (Oracle)¦START WITH로 고른 시작 줄¦맨 아래 잎 줄¦모든 줄¦부모가 두 명인 줄¦한 단계 내려갈 때마다 1씩 커집니다.
3¦[활용] CONNECT_BY_ISLEAF가 1인 줄은? (Oracle)¦더 아래로 이어지는 자식이 없는 줄¦LEVEL이 1이라 계층이 시작되는 줄¦부모가 없는 줄¦순환이 생긴 줄¦잎(leaf)인지 알려 줍니다.
3¦[활용] SYS_CONNECT_BY_PATH(ENAME, '/')가 보여 주는 것은? (Oracle)¦시작 줄부터 지금 줄까지의 경로¦파일이 저장된 위치¦형제 줄의 목록¦시작 줄의 이름만¦/KING/JONES/SCOTT 처럼 나옵니다.
3¦[활용] 정규 표현식 [^0-9]의 뜻은?¦숫자가 아닌 한 글자¦숫자로 시작하는 글자¦숫자 한 글자¦0과 9만¦대괄호 안의 ^는 '아닌 것'입니다. 대괄호 밖의 ^는 줄의 시작입니다.
3¦[활용] REGEXP_REPLACE('010-1234-5678', '[^0-9]', '')의 결과는?¦01012345678¦010-1234-5678¦---¦010 1234 5678¦숫자가 아닌 글자(-)를 모두 지웁니다. (Oracle은 기본으로 모두 바꿈)¦pg:select regexp_replace('010-1234-5678','[^0-9]','','g')
3¦[활용] 정규 표현식 'colou?r'에 맞지 않는 것은?¦colouur¦color¦colour¦my color¦?는 바로 앞 글자가 0번 또는 1번입니다.¦pg:select string_agg(x,',') from (values ('colouur'),('color'),('colour'),('my color')) t(x) where x !~ 'colou?r'
3¦[활용] PIVOT 절에서 꼭 필요한 것은? (Oracle)¦집계 함수와 FOR 칸 IN (값들)¦ORDER BY와 ROWNUM¦CONNECT BY와 PRIOR¦HAVING과 GROUPING¦PIVOT (SUM(SAL) FOR DEPTNO IN (10, 20, 30)) 처럼 씁니다.
3¦[관리] MERGE 문에서 ON의 조건에 맞는 줄이 있을 때 실행되는 부분은?¦WHEN MATCHED THEN UPDATE¦WHEN NOT MATCHED THEN INSERT¦USING¦WHEN FOUND THEN DELETE만¦맞는 줄이 없으면 WHEN NOT MATCHED THEN INSERT가 실행됩니다.
3¦[관리] 트랜잭션의 네 가지 특성이 아닌 것은?¦중복성¦원자성¦일관성¦고립성¦원자성, 일관성, 고립성, 지속성(ACID)입니다.
4¦[기본] 아래 조회의 결과는 몇 줄인가요?##T1.C1 : 1, 2, 3, NULL      T2.C1 : 2, 3, 4, NULL\n\nSELECT * FROM T1 FULL OUTER JOIN T2\nON T1.C1 = T2.C1;¦6¦4¦5¦8¦짝 2줄(2, 3), 왼쪽만 2줄(1, NULL), 오른쪽만 2줄(4, NULL)입니다. NULL끼리는 짝이 되지 않습니다.¦pg:select count(*) from (values (1),(2),(3),(null)) a(c) full join (values (2),(3),(4),(null)) b(c) on a.c=b.c
4¦[기본] 아래 조회의 결과는?##T : (C1, C2) = (1, 10), (1, NULL), (2, NULL)\n\nSELECT COUNT(C2) FROM T GROUP BY C1\nHAVING COUNT(*) >= 1 ORDER BY C1;¦1, 0¦1, 1¦2, 1¦1 한 줄만¦C1이 2인 묶음의 C2는 모두 NULL이라 COUNT(C2)가 0입니다. 줄 자체는 나옵니다.¦pg:select string_agg(n::text, ', ' order by c) from (select c1 c, count(c2) n from (values (1,10),(1,null),(2,null)) t(c1,c2) group by c1) q
4¦[기본] 아래 문장의 결과는?##SELECT COUNT(*) FROM T\nWHERE C1 IN (1, NULL);\n\nT.C1 : 1, 2, NULL¦1¦2¦3¦0¦IN 목록의 NULL은 어떤 값과도 참이 되지 않습니다. 1만 맞습니다.¦pg:select count(*) from (values (1),(2),(null)) t(c1) where c1 in (1,null)
4¦[활용] 스칼라 서브쿼리가 0줄을 돌려주면 그 칸의 값은?¦NULL¦0¦오류¦그 줄이 빠진다¦줄은 남고 값만 NULL이 됩니다. 이 점이 조인과 다릅니다.¦pg:select coalesce((select 1 where false)::text,'NULL')
4¦[활용] 아래 조회의 결과는?##T.C1 : 1, 2, 3, 4\n\nSELECT SUM(C1) FROM T A\nWHERE EXISTS (SELECT 1 FROM T B WHERE B.C1 = A.C1 + 1);¦6¦10¦9¦4¦바로 다음 숫자가 있는 1, 2, 3만 남아 합이 6입니다.¦pg:with t(c1) as (values (1),(2),(3),(4)) select sum(c1) from t a where exists (select 1 from t b where b.c1=a.c1+1)
4¦[활용] 아래 결과의 합계는?##T.C1 : 1, 2, 2, 3\n\nSELECT SUM(DISTINCT C1), SUM(C1) FROM T;¦6, 8¦8, 8¦6, 6¦4, 8¦DISTINCT는 겹치는 2를 한 번만 더합니다.¦pg:select sum(distinct c)||', '||sum(c) from (values (1),(2),(2),(3)) t(c)
4¦[활용] 아래에서 X의 값은 차례로?##T : (ID, V) = (1, 5), (2, 7), (3, 9)\n\nSELECT V - LAG(V) OVER (ORDER BY ID) AS X FROM T;¦NULL, 2, 2¦0, 2, 2¦5, 2, 2¦2, 2, NULL¦첫 줄은 앞줄이 없어 NULL이고, NULL과의 뺄셈도 NULL입니다.¦pg:select string_agg(coalesce(x::text,'NULL'), ', ' order by id) from (select id, v-lag(v) over(order by id) x from (values (1,5),(2,7),(3,9)) t(id,v)) q
4¦[활용] 급여가 100, 200, 200, 300일 때 200의 CUME_DIST() OVER (ORDER BY SAL)는?¦0.75¦0.5¦0.25¦1¦자기 값 이하인 줄이 3개라 3 ÷ 4입니다.¦pg:select distinct c from (select s, cume_dist() over(order by s) c from (values (100),(200),(200),(300)) t(s)) q where s=200
4¦[활용] 급여가 100, 200, 300, 400, 500일 때 200의 PERCENT_RANK() OVER (ORDER BY SAL)는?¦0.25¦0.2¦0.4¦0.5¦(순위 - 1) ÷ (전체 - 1) = 1 ÷ 4입니다.¦pg:select c from (select s, percent_rank() over(order by s) c from (values (100),(200),(300),(400),(500)) t(s)) q where s=200
4¦[활용] 급여가 100, 100, 300, 500일 때 300의 RATIO_TO_REPORT(SAL) OVER ()는? (Oracle)¦0.3¦0.25¦0.75¦0.5¦전체 합 1000 가운데 300의 몫입니다.¦pg:select round(s::numeric/sum(s) over(),1) from (values (100),(100),(300),(500)) t(s) order by s offset 2 limit 1
4¦[활용] LAST_VALUE(SAL) OVER (PARTITION BY DEPTNO ORDER BY SAL)가 부서의 최댓값이 아닌 자기 값을 주는 까닭은?¦기본 범위가 지금 줄까지라서¦LAST_VALUE가 앞에서부터 세서¦PARTITION BY가 무시돼서¦NULL이 섞여 있어서¦ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING을 적으면 최댓값이 나옵니다.
4¦[활용] 아래 조회의 결과는 몇 줄인가요?##EMP : (DEPTNO, SAL) = (10,1), (10,2), (20,3), (20,3), (30,5)\n\nSELECT * FROM (SELECT DEPTNO, RANK() OVER\n  (PARTITION BY DEPTNO ORDER BY SAL DESC) R FROM EMP)\nWHERE R = 1;¦4¦3¦5¦1¦20번 부서는 3이 두 명이라 공동 1등이 두 줄 나옵니다.¦pg:select count(*) from (select d, rank() over(partition by d order by s desc) r from (values (10,1),(10,2),(20,3),(20,3),(30,5)) e(d,s)) q where r=1
4¦[활용] 아래 계층형 질의의 결과 줄 수는? (Oracle)##EMP : (EMPNO, MGR) = (1,NULL), (2,1), (3,2), (4,3), (5,1)\n\nSELECT EMPNO FROM EMP WHERE EMPNO <> 2\nSTART WITH MGR IS NULL\nCONNECT BY PRIOR EMPNO = MGR;¦4¦2¦5¦3¦WHERE는 다 펼친 뒤 2번 줄만 뺍니다. 그 아래의 3, 4번은 남습니다.¦pg:with recursive e(n,m) as (values (1,null),(2,1),(3,2),(4,3),(5,1)), r as (select n,m from e where m is null union all select e.n,e.m from e join r on e.m=r.n) select count(*) from r where n<>2
4¦[활용] 위에서 아래로 펼칠 때 2번과 그 부하까지 모두 빼는 조건은? (Oracle)¦CONNECT BY PRIOR EMPNO = MGR AND EMPNO <> 2¦WHERE EMPNO <> 2 AND PRIOR EMPNO = MGR AND LEVEL > 1¦START WITH EMPNO <> 2¦ORDER SIBLINGS BY EMPNO <> 2¦CONNECT BY에서 끊으면 그 아래로 내려가지 않습니다.
4¦[활용] 아래 결과의 줄 수는?##EMP : (DEPTNO, JOB) = (10,A), (10,B), (20,A)\n\nSELECT DEPTNO, JOB, COUNT(*) FROM EMP\nGROUP BY CUBE(DEPTNO, JOB);¦8¦6¦5¦3¦(부서, 직무) 3줄, 부서 2줄, 직무 2줄, 전체 1줄입니다.¦pg:select count(*) from (select d,j from (values (10,'A'),(10,'B'),(20,'A')) e(d,j) group by cube(d,j)) q
4¦[활용] ROLLUP 결과에서 소계 줄에 '소계'라고 표시하려면? (Oracle)¦CASE GROUPING(JOB) WHEN 1 THEN '소계' ELSE JOB END¦NVL2(JOB, '소계', JOB)¦DECODE(JOB, 1, '소계')¦CASE WHEN JOB IS NOT NULL THEN '소계' ELSE JOB END¦NVL(JOB, '소계')는 원래 NULL인 직무까지 소계로 보이게 합니다.
4¦[관리] 아래를 실행한 뒤 남는 값은?##T.C1 : 1 (COMMIT됨)\n\nUPDATE T SET C1 = 2;\nSAVEPOINT A;\nUPDATE T SET C1 = 3;\nSAVEPOINT B;\nUPDATE T SET C1 = 4;\nROLLBACK TO A;\nCOMMIT;¦2¦1¦3¦4¦A를 찍을 때의 값은 2입니다. A로 돌아가면 그 뒤의 B도 사라집니다.
4¦[관리] 표 A(부모)와 B(자식)가 외래키(ON DELETE CASCADE)로 이어져 있습니다. A에서 1을 지우면 B에 남는 줄 수는?##A.ID : 1, 2      B.A_ID : 1, 1, 2, NULL¦2¦4¦3¦0¦1을 가리키던 두 줄이 함께 지워지고, 2와 NULL이 남습니다.
4¦[관리] 역할(ROLE)을 쓰는 까닭으로 가장 적절한 것은?¦권한 여러 개를 묶어 여러 사용자에게 한 번에 주려고¦사용자의 비밀번호를 저장하려고¦표를 자동으로 백업하려고¦한 사용자가 만든 표를 다른 사용자가 못 보게 하려고¦역할의 권한을 바꾸면 받은 사람 모두에게 반영됩니다.
4¦[모델링] 주식별자가 (학번, 과목번호)이고 '교수번호 → 과목번호' 종속이 있습니다. 제3정규형이지만 어긋난 것은?¦BCNF¦제1정규형¦제2정규형¦어긋난 것이 없다¦교수번호가 결정자인데 후보키가 아닙니다.
4¦[모델링] 이력이 아주 많은 주문 표에서 '최근 주문'을 자주 찾을 때 쓰는 반정규화 방법은?¦최신 여부를 나타내는 칸을 더한다¦주식별자를 없앤다¦모든 칸에 NULL을 허락한다¦고객 표를 지운다¦이력 테이블 칼럼 추가라고 합니다. 값을 맞게 관리하는 일이 늘어납니다.
4¦[모델링] 슈퍼타입/서브타입 모델을 표로 바꿀 때, 대부분의 거래가 전체를 한꺼번에 읽는다면 알맞은 방법은?¦하나의 표로 합친다(All in One)¦서브타입마다 표를 만든다(Plus)¦슈퍼와 서브를 1:1로 나눈다¦모두 뷰로만 만든다¦따로따로 읽는 일이 많으면 나누는 편이 낫습니다.
`);

M.py = read(String.raw`
1¦print(7 % 3) 의 결과는?¦1¦2¦2.33¦21¦7을 3으로 나눈 나머지입니다.¦py
1¦print(2 ** 5) 의 결과는?¦32¦10¦25¦7¦2를 다섯 번 곱합니다.¦py
1¦print(len('hello')) 의 결과는?¦5¦4¦6¦hello¦글자 수를 셉니다.¦py
1¦print(type(3.0).__name__) 의 결과는?¦float¦int¦str¦double¦소수점이 있으면 float입니다.¦py
1¦print('ab' * 3) 의 결과는?¦ababab¦ab3¦aaabbb¦오류¦글자에 숫자를 곱하면 그만큼 되풀이합니다.¦py
1¦print(int('12') + 3) 의 결과는?¦15¦123¦오류¦12.3¦글자를 정수로 바꾼 뒤 더합니다.¦py
1¦print(10 / 2) 의 결과는?¦5.0¦5¦2¦10¦/ 는 나누어떨어져도 float를 줍니다.¦py
1¦print(3 == 3.0) 의 결과는?¦True¦False¦오류¦None¦자료형은 다르지만 값이 같습니다.¦py
1¦print('robot'.upper()) 의 결과는?¦ROBOT¦Robot¦robot¦rOBOT¦모두 대문자로 바꾼 새 글자를 줍니다.¦py
1¦print(max([3, 9, 4])) 의 결과는?¦9¦3¦4¦16¦가장 큰 값입니다.¦py
1¦print('a' in 'cat') 의 결과는?¦True¦False¦1¦a¦in은 들어 있는지를 봅니다.¦py
1¦파이썬에서 아무 값도 없음을 뜻하는 것은?¦None¦null¦empty¦void¦return이 없는 함수도 None을 돌려줍니다.
1¦파이썬에서 '그리고'에 해당하는 것은?¦and¦&&¦+¦with¦파이썬은 and, or, not을 낱말로 씁니다.
1¦변수 이름으로 쓸 수 없는 것은?¦2nd¦second¦_second¦second2¦숫자로 시작할 수 없습니다.
1¦?¦튜플은 (1, 2) 처럼 소괄호로 만든다.¦1¦리스트는 [ ], 딕셔너리와 집합은 { }를 씁니다.
1¦?¦파이썬 파일의 확장자는 .py이다.¦1¦노트북 파일은 .ipynb입니다.
2¦print([1, 2] + [3]) 의 결과는?¦[1, 2, 3]¦[1, 2, [3]]¦[4, 2]¦오류¦리스트끼리 더하면 이어 붙습니다.¦py
2¦print('-'.join(['a', 'b', 'c'])) 의 결과는?¦a-b-c¦-abc¦abc-¦['a-b-c']¦사이사이에 넣어 이어 붙입니다.¦py
2¦print('  hi '.strip() + '!') 의 결과는?¦hi!¦  hi !¦hi !¦ hi!¦strip은 앞뒤의 빈칸을 지웁니다.¦py
2¦print(list(range(3, 0, -1))) 의 결과는?¦[3, 2, 1]¦[3, 2, 1, 0]¦[1, 2, 3]¦[]¦끝 숫자 0은 들어가지 않습니다.¦py
2¦이 코드의 결과는?##a, b = 1, 2\na, b = b, a\nprint(a, b)¦2 1¦1 2¦2 2¦1 1¦두 값을 한 번에 맞바꿉니다.¦py
2¦이 코드의 결과는?##d = {'a': 1}\nd['a'] = 5\nd['b'] = 2\nprint(len(d))¦2¦3¦1¦5¦'a'는 값이 바뀔 뿐 새로 생기지 않습니다.¦py
2¦이 코드의 결과는?##li = [3, 1, 2]\nprint(li.sort())¦None¦[1, 2, 3]¦[3, 1, 2]¦오류¦sort는 원본을 바꾸고 None을 돌려줍니다. 결과가 필요하면 sorted를 씁니다.¦py
2¦이 코드의 결과는?##x = 5\nprint('홀수' if x % 2 else '짝수')¦홀수¦짝수¦1¦오류¦나머지 1은 참으로 봅니다.¦py
2¦이 코드의 결과는?##def f(a, b=10):\n    return a + b\nprint(f(1, b=2))¦3¦11¦12¦오류¦값을 주면 기본값 대신 그 값을 씁니다.¦py
2¦이 코드의 결과는?##li = [1, 2, 3, 4]\nli.pop(1)\nprint(li)¦[1, 3, 4]¦[2, 3, 4]¦[1, 2, 3]¦[1, 2, 4]¦1번 자리(두 번째)의 값을 꺼내 지웁니다.¦py
2¦이 코드의 결과는?##print([x for x in 'a1b2' if x.isdigit()])¦['1', '2']¦[1, 2]¦['a', 'b']¦12¦글자라서 따옴표가 붙은 채로 남습니다.¦py
2¦이 코드의 결과는?##s = {1, 2, 3} & {2, 3, 4}\nprint(len(s))¦2¦4¦6¦3¦&는 양쪽에 다 있는 값(2, 3)입니다.¦py
2¦with open('a.txt', 'a') as f 에서 'a'의 뜻은?¦뒤에 이어 쓴다¦모두 지우고 새로 쓴다¦읽기만 한다¦파일을 지운다¦'w'는 있던 내용을 지우고, 'r'은 읽기입니다.
2¦글자가 숫자로 바뀌지 않을 때(int('a')) 나는 오류는?¦ValueError¦KeyError¦IndexError¦NameError¦없는 key는 KeyError, 범위를 넘으면 IndexError입니다.
2¦li = [1, 2, 3]에서 li[5]를 읽으면 나는 오류는?¦IndexError¦KeyError¦ValueError¦None이 나온다¦자르기 li[5:]는 오류 없이 빈 리스트를 줍니다.
2¦?¦함수 안에서 바깥 변수의 값을 읽기만 할 때는 global이 필요 없다.¦1¦바깥 변수에 새 값을 넣을 때 global이 필요합니다.
2¦?¦a = [1, 2]; b = [1, 2] 일 때 a is b 는 True다.¦0¦값은 같아서 ==는 True지만, 서로 다른 객체라 is는 False입니다.
2¦>¦가상환경에서 새 프로젝트를 시작하는 순서대로 고르세요.¦폴더 만들기 » python -m venv » 가상환경 켜기 » pip install » 코드 실행¦켜지 않고 설치하면 PC 전체에 설치됩니다.
3¦이 코드의 결과는?##def f():\n    try:\n        return 'A'\n    finally:\n        print('B', end=' ')\nprint(f())¦B A¦A B¦A¦B¦return하기 전에 finally가 먼저 실행됩니다.¦py
3¦이 코드의 결과는?##a = [[0] * 2] * 2\na[0][0] = 1\nprint(a)¦[[1, 0], [1, 0]]¦[[1, 0], [0, 0]]¦[[1, 1], [0, 0]]¦[[1, 0], [0, 1]]¦같은 안쪽 리스트를 두 번 가리킵니다. 따로 만들려면 [[0] * 2 for _ in range(2)]로 씁니다.¦py
3¦이 코드의 결과는?##f = [lambda: i for i in range(3)]\nprint([g() for g in f])¦[2, 2, 2]¦[0, 1, 2]¦[0, 0, 0]¦[3, 3, 3]¦부를 때의 i를 봅니다. 반복이 끝난 뒤라 모두 2입니다.¦py
3¦이 코드의 결과는?##class A:\n    def hi(self): return 'A'\nclass B(A):\n    def hi(self): return super().hi() + 'B'\nprint(B().hi())¦AB¦A¦B¦BA¦super()로 부모의 메서드를 먼저 부릅니다.¦py
3¦이 코드의 결과는?##def g():\n    yield 1\n    yield 2\nx = g()\nnext(x)\nprint(list(x))¦[2]¦[1, 2]¦[1]¦[]¦이미 꺼낸 1은 다시 나오지 않습니다.¦py
3¦이 코드의 결과는?##print(sorted(['bb', 'a', 'ccc'], key=len, reverse=True))¦['ccc', 'bb', 'a']¦['a', 'bb', 'ccc']¦['bb', 'a', 'ccc']¦['ccc', 'a', 'bb']¦길이를 기준으로 긴 것부터입니다.¦py
3¦이 코드의 결과는?##from collections import Counter\nprint(Counter('banana').most_common(1))¦[('a', 3)]¦[('b', 1)]¦a¦[('n', 2)]¦가장 많이 나온 것과 그 횟수입니다.¦py
3¦이 코드의 결과는?##a, *b = [1, 2, 3]\nprint(b)¦[2, 3]¦2¦(2, 3)¦3¦*는 남은 값을 리스트로 받습니다.¦py
3¦이 코드의 결과는?##d = {'a': 1, 'b': 2}\nprint({v: k for k, v in d.items()})¦{1: 'a', 2: 'b'}¦{'a': 1, 'b': 2}¦{'a': 'b'}¦[1, 2]¦이름표와 값을 뒤집은 새 딕셔너리입니다.¦py
3¦이 코드의 결과는?##print(any([0, '', 3]), all([1, 'a', []]))¦True False¦True True¦False False¦False True¦any는 하나라도 참이면, all은 모두 참이어야 True입니다. 빈 리스트는 거짓입니다.¦py
3¦넘파이에서 a가 [1 5 3]일 때 a.argmax()는?¦1¦5¦2¦3¦가장 큰 값이 있는 자리 번호입니다.
3¦모양이 (3, 4)인 배열에 sum(axis=0)을 하면 결과의 모양은?¦(4,)¦(3,)¦(3, 4)¦(1,)¦axis=0은 줄 방향으로 더해 칸마다 하나씩 남습니다.
3¦모양 (3, 1)과 (1, 4)인 배열을 더하면 결과의 모양은?¦(3, 4)¦(3, 1)¦(4, 3)¦더할 수 없다¦크기가 1인 쪽을 늘려 맞춥니다(브로드캐스팅).
3¦판다스에서 두 표를 key 칸으로 잇는 함수는?¦pd.merge(a, b, on='key')¦pd.concat([a, b], on='key')¦a.append(b, 'key')¦pd.link(a, b)¦SQL의 join과 같습니다. concat은 위아래나 옆으로 그대로 붙입니다.
3¦판다스에서 칸마다의 개수, 평균, 최솟값 등을 한꺼번에 보는 것은?¦df.describe()¦df.info()¦df.head()¦df.shape¦info는 자료형과 빈칸 수를 보여 줍니다.
3¦@property를 붙이면?¦메서드를 괄호 없이 값처럼 읽는다¦값을 바꾸지 못하게 지운다¦클래스를 만들지 않고 부른다¦메서드가 더 빨라진다¦obj.area 처럼 씁니다.
3¦?¦dict의 key로 리스트를 쓸 수 있다.¦0¦바뀔 수 있는 값은 key가 되지 못합니다. 튜플은 됩니다.
3¦?¦except Exception: pass 는 오류를 숨겨 원인을 찾기 어렵게 한다.¦1¦적어도 기록을 남기고, 잡을 오류를 좁혀 적습니다.
3¦=¦번호를 1부터 매기며 하나씩 꺼내세요.¦start¦enumerate의 시작 번호를 정합니다.¦2¦for i, v in enumerate(li, ____=1):
3¦=¦파일을 끝나면 저절로 닫히게 여세요.¦with¦중간에 오류가 나도 닫힙니다.¦2¦____ open('a.txt') as f:
3¦=¦부모 클래스의 __init__을 부르세요.¦super()¦부모가 정한 처음 값도 함께 만들어집니다.¦2¦____.__init__(name)
3¦=¦빈칸을 평균으로 채우세요. (판다스)¦fillna¦dropna는 줄을 버리고, fillna는 채웁니다.¦2¦df['age'].____(df['age'].mean())
3¦=¦날짜 글자를 날짜형으로 바꾸세요. (판다스 pd)¦to_datetime¦바꾼 뒤에는 .dt.month처럼 달만 꺼낼 수 있습니다.¦2¦df['day'] = pd.____(df['day'])
4¦=¦리스트 li의 값을 거꾸로 뒤집은 새 리스트를 자르기(슬라이싱)로 만드세요.¦li[::-1]¦뒤에서부터 한 칸씩 옵니다.¦2
4¦=¦딕셔너리 d를 JSON 글자로 바꾸세요. 한글이 그대로 보이게 하세요. (json을 불러옴)¦json.dumps(d, ensure_ascii=False)¦ensure_ascii를 끄지 않으면 한글이 \u로 바뀝니다.¦2
4¦=¦리스트 li에서 겹치는 값을 없앤 개수를 구하는 식을 쓰세요.¦len(set(li))¦집합으로 바꾸면 겹침이 사라집니다.¦2
4¦=¦사전 d를 값이 큰 순서로 정렬한 (이름표, 값) 리스트를 만드세요. (lambda x 사용)¦sorted(d.items(), key=lambda x: x[1], reverse=True)¦x[1]이 값입니다.¦2
4¦=¦df에서 name과 age 두 칸만 고르세요. (판다스)¦df[['name', 'age']]¦칸 이름의 리스트를 넣어 대괄호가 두 겹입니다.¦2
4¦=¦df의 칸 이름 old를 new로 바꾼 표를 만드세요. (판다스)¦df.rename(columns={'old': 'new'})¦원본은 그대로라 다시 담아야 합니다.¦2
4¦=¦df에서 city 칸의 값마다 몇 번 나오는지 세세요. (판다스)¦df['city'].value_counts()¦많은 것부터 나옵니다.¦2
4¦=¦지금 가상환경의 파이썬으로 main.py를 실행하세요. (터미널)¦python main.py¦가상환경을 먼저 켜야 설치한 라이브러리를 찾습니다.
4¦=¦윈도우 PowerShell에서 penv 가상환경을 켜세요. (프로젝트 폴더에서)¦penv\Scripts\activate ;; .\penv\Scripts\activate ;; penv\Scripts\Activate.ps1 ;; .\penv\Scripts\Activate.ps1¦앞에 (penv)가 붙으면 켜진 것입니다. 끌 때는 deactivate입니다.
4¦=¦a와 b 두 넘파이 배열의 행렬곱을 @로 쓰세요.¦a @ b¦np.matmul(a, b)와 같습니다. a * b는 칸마다 곱하기입니다.¦2
4¦=¦1부터 100까지의 합을 sum과 range로 쓰세요.¦sum(range(1, 101))¦끝 숫자는 들어가지 않으니 101입니다.¦2
4¦아래 코드가 느린 가장 큰 까닭은? (names는 십만 개짜리 리스트)##for x in data:\n    if x in names:\n        count += 1¦in이 매번 리스트를 처음부터 훑어서¦count를 더하는 일이 느려서¦for가 while보다 느려서¦if가 두 번 실행돼서¦names를 set으로 바꾸면 훨씬 빨라집니다.
4¦판다스에서 df[df.a > 1]['b'] = 0 이 원본에 반영되지 않을 수 있는 까닭은?¦고른 결과가 복사본일 수 있어서¦0은 넣을 수 없어서¦b가 글자라서¦대괄호를 두 번 써서 오류가 나서¦df.loc[df.a > 1, 'b'] = 0 으로 한 번에 적습니다.
4¦여러 쓰레드가 계산을 나눠 해도 파이썬(CPython 기본판)에서 빨라지지 않는 까닭은?¦한 번에 한 쓰레드만 파이썬 코드를 실행해서(GIL)¦쓰레드가 메모리를 두 배 써서¦쓰레드마다 가상환경을 따로 만들어야 해서¦print가 섞여서¦계산은 여러 프로세스로 나누고, 기다리는 일은 쓰레드나 asyncio가 어울립니다.
`);

M.web = read(String.raw`
1¦HTML에서 다른 쪽으로 가는 링크를 만드는 태그는?¦<a>¦<link>¦<p>¦<img>¦href에 갈 주소를 적습니다. <link>는 CSS 파일을 이을 때 씁니다.
1¦HTML에서 그림을 넣는 태그는?¦<img>¦<pic>¦<src>¦<div>¦src에 그림 주소, alt에 그림 설명을 적습니다.
1¦CSS에서 class가 box인 것을 고르는 표시는?¦.box¦#box¦box()¦@box¦점은 class, #은 id입니다.
1¦한 페이지에 하나만 있어야 하는 이름표는?¦id¦class¦name¦style¦class는 여러 곳에 같이 쓸 수 있습니다.
1¦화면에 글자를 쳐 넣는 칸을 만드는 태그는?¦<input>¦<type>¦<write>¦<text>¦여러 줄이면 <textarea>를 씁니다.
1¦JavaScript에서 다시 바꾸지 않을 값을 담을 때 쓰는 것은?¦const¦let¦var¦def¦바뀌는 값은 let으로 만듭니다.
1¦브라우저에서 console.log의 글이 나오는 곳은?¦개발자 도구의 콘솔¦화면 맨 위¦서버의 기록¦주소창¦F12를 눌러 엽니다.
1¦서버에 요청하고 답을 받는 정해진 창구를 부르는 말은?¦API¦CSS¦IDE¦DOM¦프로그램끼리 약속한 주소와 형식으로 주고받습니다.
1¦Django에서 설정(DB, 앱 목록 등)을 모아 둔 파일은?¦settings.py¦manage.py¦urls.py¦apps.py¦manage.py는 명령을 실행하는 파일입니다.
1¦Django의 관리자 화면 주소는 보통 무엇인가요?¦/admin¦/manage¦/root¦/docs¦urls.py에 처음부터 들어 있습니다.
1¦React에서 화면을 만들 때 쓰는, HTML처럼 생긴 문법은?¦JSX¦XML¦SQL¦YAML¦JavaScript 안에 화면 모양을 적습니다.
1¦JSX에서 HTML의 class 대신 쓰는 이름은?¦className¦classes¦cssClass¦style¦class는 JavaScript에서 이미 쓰는 낱말이라서입니다.
1¦내 PC에서 돌리는 서버의 주소 localhost:8000에서 8000은?¦포트 번호¦비밀번호¦사용자 수¦화면 크기¦한 컴퓨터 안의 여러 프로그램을 구별합니다.
1¦도메인 이름(example.com)을 IP 주소로 바꿔 주는 것은?¦DNS¦CSS¦ORM¦SSH¦전화번호부와 같은 일을 합니다.
1¦?¦CSS가 없어도 HTML 글은 브라우저에 보인다.¦1¦꾸밈만 없을 뿐 내용은 나옵니다.
1¦?¦React는 브라우저에서 돌아가는 JavaScript 라이브러리다.¦1¦서버에서 미리 그려 주는 방법도 있지만 기본은 브라우저입니다.
1¦?¦비밀번호는 화면의 JavaScript 코드 안에 적어 두면 안전하다.¦0¦누구나 브라우저에서 코드를 볼 수 있습니다.
2¦JavaScript에서 == 대신 === 를 쓰라고 하는 까닭은?¦자료형까지 같은지 봐서 뜻밖의 변환이 없어서¦==는 글자끼리 견줄 때 항상 오류가 나서¦== 는 이제 없어져서¦숫자에만 쓸 수 있어서¦'1' == 1 은 참이지만 '1' === 1 은 거짓입니다.
2¦[1, 2, 3].filter(x => x > 1)의 결과는?¦[2, 3]¦[1]¦2¦[false, true, true]¦조건이 참인 것만 남긴 새 배열입니다.
2¦[1, 2, 3].map(x => x * 2)의 결과는?¦[2, 4, 6]¦[1, 2, 3]¦12¦[2]¦하나씩 바꾼 새 배열입니다.
2¦const {name} = user 의 뜻은?¦user에서 name 값을 꺼내 담는다¦user에 name을 새로 넣는다¦user를 name으로 바꾼다¦name이라는 함수를 만든다¦구조 분해라고 합니다.
2¦user?.name 에서 ?. 를 쓰는 까닭은?¦user가 없어도 오류 없이 undefined를 받으려고¦name이 있는지 물어보려고¦user에 name이 없으면 빈 이름을 새로 만들려고¦두 값 중 하나를 고르려고¦없는 것의 속성을 읽으면 오류가 납니다.
2¦React에서 조건에 따라 보여 주려고 {open && <Menu />} 라고 쓰면?¦open이 참일 때만 Menu가 보인다¦open이 거짓일 때만 보인다¦항상 보인다¦Menu가 두 번 보인다¦&&는 앞이 참일 때 뒤를 돌려줍니다.
2¦onClick={save()} 라고 쓰면 생기는 일은?¦그릴 때 바로 실행된다¦누를 때 실행된다¦실행되지 않는다¦두 번 눌러야 한다¦함수를 넘기려면 onClick={save} 또는 {() => save()}로 씁니다.
2¦Django에서 화면 조각을 물려받는 태그 {% extends 'base.html' %}의 좋은 점은?¦머리말 같은 공통 부분을 한 곳에서 고친다¦화면이 두 배 빨라진다¦화면마다 다른 CSS 파일을 저절로 골라 준다¦로그인이 필요 없다¦바뀌는 부분만 {% block %}에 적습니다.
2¦Django에서 주소에 이름을 붙이고 {% url 'detail' id %}로 쓰면 좋은 점은?¦주소가 바뀌어도 템플릿을 고치지 않는다¦주소를 바꿀 때 DB까지 함께 바꿔 준다¦더 빨리 열린다¦로그인을 확인한다¦urls.py의 name으로 찾아갑니다.
2¦Django 폼에서 form.is_valid()가 하는 일은?¦값이 규칙에 맞는지 확인한다¦DB에 저장한다¦화면을 그린다¦사용자를 로그인시킨다¦통과한 값은 cleaned_data에 들어 있습니다.
2¦FastAPI에서 /items?limit=10 의 limit처럼 ? 뒤로 받는 값은?¦쿼리 매개변수¦경로 매개변수¦본문(body)¦쿠키¦주소 길에 없는 함수 인자는 쿼리로 봅니다.
2¦FastAPI에서 @app.get('/items/{id}')의 id를 int로 적고 글자를 보내면?¦422 오류가 난다¦0으로 바뀐다¦글자 그대로 들어온다¦404가 난다¦자료형이 맞지 않는다고 알려 줍니다.
2¦새 글이 만들어졌을 때 알맞은 상태 번호는?¦201¦200만 가능¦302¦404¦201은 새로 만들어졌다는 뜻입니다.
2¦403과 401의 차이는?¦401은 누구인지 모름, 403은 알지만 권한이 없음¦401은 서버 오류, 403은 주소 오류¦둘은 같은 뜻¦401은 성공, 403은 실패¦로그인하면 풀리는 것이 401입니다.
2¦CSS의 display: flex가 주로 하는 일은?¦안의 것들을 한 줄이나 한 칸으로 나란히 놓는다¦글자를 굵게 한다¦안의 글자 크기를 화면 폭에 맞춰 바꾼다¦화면을 숨긴다¦justify-content와 align-items로 맞춤을 정합니다.
2¦휴대폰처럼 좁은 화면에서만 다른 CSS를 쓰려면?¦@media (max-width: 600px)¦@import url(mobile.css) only¦@import small¦!important¦화면 폭에 따라 규칙을 나눕니다.
2¦?¦fetch는 404를 받아도 오류를 던지지 않는다.¦1¦연결 자체가 실패할 때만 던집니다. res.ok를 따로 확인해야 합니다.
2¦?¦React의 state를 바꾸면 그 줄 바로 다음에서 새 값을 읽을 수 있다.¦0¦다음에 그릴 때 새 값이 보입니다.
2¦?¦Django의 migrate는 받은 사람마다 자기 DB에 실행해야 한다.¦1¦마이그레이션 파일은 코드와 함께 오지만 DB는 각자 따로입니다.
2¦>¦폼으로 글을 쓰는 Django 흐름을 순서대로 고르세요.¦GET으로 빈 폼 열기 » 내용 적고 POST » is_valid 확인 » save » 목록으로 넘기기¦저장 뒤에 넘겨야 새로 고침으로 두 번 저장되지 않습니다.
3¦useEffect에서 setInterval을 켰습니다. 화면을 떠날 때 해야 할 일은?¦return으로 clearInterval 하는 함수를 돌려준다¦state를 0으로 만든다¦setInterval을 한 번 더 불러 새 것으로 바꾼다¦아무것도 안 해도 된다¦치우지 않으면 화면이 사라져도 계속 돌고, 다시 들어오면 두 개가 됩니다.
3¦목록의 key로 배열 번호(index)를 쓰면 문제가 되는 때는?¦중간에 넣거나 지우거나 순서를 바꿀 때¦목록이 열 개를 넘을 때¦글자를 보여 줄 때¦처음 그릴 때¦다른 항목과 헷갈려 입력칸의 값이 엉뚱한 줄에 남습니다.
3¦부모와 멀리 떨어진 자식이 같은 값을 써야 할 때, props를 계속 넘기는 대신 쓸 수 있는 것은?¦Context¦key¦fragment¦ref만¦여러 단계를 거쳐 넘기는 것을 줄여 줍니다.
3¦로그인 토큰을 브라우저의 localStorage에 두면 걱정되는 점은?¦XSS가 있으면 스크립트가 읽어 갈 수 있다¦새로 고치면 사라진다¦서버가 느려진다¦다른 사이트가 저절로 읽는다¦HttpOnly 쿠키는 스크립트가 읽지 못합니다. 어느 쪽이든 XSS를 막는 것이 먼저입니다.
3¦CSRF 공격이 노리는 것은?¦로그인된 브라우저가 쿠키를 저절로 보내는 점¦사용자가 비밀번호를 짧게 정하는 점¦서버의 시계가 느린 점¦CSS 파일이 큰 점¦다른 사이트가 꾸민 요청에도 쿠키가 따라갑니다. 토큰이나 SameSite로 막습니다.
3¦SQL 주입을 막는 가장 기본적인 방법은?¦값을 따로 넘기는 매개변수 방식을 쓴다¦따옴표를 두 번 쓴다¦사용자가 넣은 글을 모두 대문자로 바꾼다¦표 이름을 숨긴다¦ORM도 안에서 이 방식을 씁니다.
3¦Django에서 filter로 만든 쿼리셋은 언제 DB에 묻나요?¦실제로 값을 꺼내 쓸 때¦filter를 적은 순간¦서버를 켤 때¦하루에 한 번¦게으른 실행이라 조건을 이어 붙여도 한 번만 묻습니다.
3¦여러 저장을 한 묶음으로 하고, 중간에 실패하면 모두 되돌리는 Django 기능은?¦transaction.atomic¦select_related¦get_or_create¦login_required¦이체나 주문처럼 함께 되어야 하는 일에 씁니다.
3¦FastAPI의 Depends는 무엇을 하나요?¦필요한 것(DB 연결, 로그인 확인)을 미리 준비해 넣어 준다¦라이브러리를 설치한다¦함수를 두 번 부른다¦함수가 끝난 뒤 결과를 JSON 파일로 저장해 둔다¦여러 주소에서 같은 준비를 되풀이하지 않게 합니다.
3¦웹 서버(Nginx, Caddy)를 앱 앞에 두는 까닭으로 알맞은 것은?¦https와 정적 파일을 맡고 요청을 앱에 넘겨 준다¦Django 모델이 바뀌면 DB 표를 저절로 고쳐 준다¦코드를 고쳐 준다¦가지를 합쳐 준다¦리버스 프록시라고 합니다.
3¦WebSocket 연결이 끊겼을 때 화면이 해야 할 일로 알맞은 것은?¦끊겼다고 보여 주고, 간격을 늘리며 다시 연결한다¦마지막 값을 계속 지금 값처럼 보여 준다¦아무 표시 없이 멈춘다¦0.01초마다 계속 다시 연결한다¦옛 값을 지금 값으로 믿으면 로봇에서는 위험합니다.
3¦캐시 때문에 고친 JS가 반영되지 않을 때 흔히 쓰는 방법은?¦파일 이름에 내용으로 만든 글자를 붙인다¦파일을 두 번 올린다¦사용자에게 브라우저를 다시 설치하게 한다¦HTML을 지운다¦app.3f2a1c.js처럼 이름이 바뀌면 새로 받습니다. Vite 빌드가 이렇게 합니다.
3¦?¦서버에서 값을 확인하면 화면에서는 확인하지 않아도 안전에는 문제가 없다.¦1¦화면의 확인은 편하게 쓰라고 하는 것이고, 안전은 서버가 지킵니다.
3¦?¦HTTPS를 쓰면 SQL 주입도 막아진다.¦0¦HTTPS는 오가는 길만 지킵니다. 내용이 나쁜 것은 서버가 막아야 합니다.
3¦=¦배열 items에서 id가 3인 것을 뺀 새 배열을 만드세요.¦filter¦filter는 참인 것만 남깁니다. 원본은 그대로입니다.¦2¦setItems(items.____(x => x.id !== 3))
3¦=¦객체 user의 name만 바꾼 새 객체를 만드세요.¦...user¦펼쳐서 옮긴 뒤 바꿀 것만 덮어씁니다.¦2¦setUser({ ____, name: 'kim' })
3¦=¦fetch로 글을 보낼 때 방식을 채우세요.¦POST¦보내지 않으면 기본은 GET입니다.¦¦fetch('/api/posts', { method: '____', body: JSON.stringify(post) })
3¦=¦폼을 보낼 때 새로 고침을 막으세요.¦preventDefault¦그다음 fetch로 직접 보냅니다.¦2¦const onSubmit = e => { e.____(); save() }
3¦=¦이어진 부서 표를 한 번에 함께 가져오세요. (Django)¦select_related¦줄마다 다시 묻는 N+1 문제를 줄입니다.¦2¦Emp.objects.____('dept')
4¦=¦Django에서 관리 명령으로 파이썬 셸을 여세요.¦python manage.py shell¦모델을 불러와 바로 조회해 볼 수 있습니다.
4¦=¦Django에서 blog 앱의 시험(test)만 돌리세요.¦python manage.py test blog¦앱 이름을 빼면 모두 돌립니다.
4¦=¦Django 모델 Post에서 title 칸(글자, 최대 100)을 만드는 줄을 쓰세요. (title = 로 시작)¦title = models.CharField(max_length=100)¦긴 글은 TextField를 씁니다.¦2
4¦=¦Django에서 Post의 개수를 세는 식을 쓰세요.¦Post.objects.count() ;; Post.objects.all().count()¦len으로 세면 모두 가져온 뒤 세어 느립니다.¦2
4¦=¦React에서 배열 items의 개수를 화면에 넣으세요. (중괄호 포함)¦{items.length}¦JSX 안에서 값은 중괄호로 넣습니다.¦2
4¦=¦main.py의 app을 8080번 포트로 켜세요. (uvicorn)¦uvicorn main:app --port 8080¦같은 포트를 다른 프로그램이 쓰고 있으면 오류가 납니다.
4¦=¦다른 기기에서도 들어올 수 있게 main.py의 app을 켜세요. (uvicorn, 포트는 기본)¦uvicorn main:app --host 0.0.0.0¦믿을 수 있는 망에서만 씁니다.
4¦=¦Vite로 my-web이라는 새 프로젝트를 만드세요. (npm)¦npm create vite@latest my-web ;; npm create vite my-web¦그다음 react를 고르고 npm install을 합니다.
4¦=¦Docker Compose로 묶은 서비스들을 뒤에서 켜세요.¦docker compose up -d ;; docker-compose up -d¦-d는 터미널을 붙잡지 않고 뒤에서 돌린다는 뜻입니다.
4¦=¦Docker Compose 서비스 web의 기록을 계속 보세요.¦docker compose logs -f web ;; docker-compose logs -f web¦-f는 새로 쌓이는 것을 따라 봅니다.
4¦=¦터미널에서 http://localhost:8000/robots 를 불러 답을 보세요.¦curl http://localhost:8000/robots¦브라우저 없이 서버가 답하는지 볼 때 씁니다.
4¦화면은 로그아웃됐는데 다른 탭에서는 여전히 글이 저장됩니다. 서버에서 볼 것은?¦요청마다 세션이나 토큰이 아직 살아 있는지¦화면의 버튼 색¦로그아웃 버튼이 두 번 눌렸는지¦CSS 캐시¦로그아웃은 서버의 세션을 없애야 끝납니다.
4¦목록 화면이 글이 늘수록 느려집니다. 가장 먼저 해 볼 일은?¦한 쪽씩 나누고 나가는 조회 수를 본다¦서버를 하나 더 산다¦서버의 메모리를 두 배로 늘려 본다¦글꼴을 바꾼다¦모두 가져오는지, 줄마다 다시 묻는지부터 봅니다.
4¦같은 요청이 두 번 와도 결과가 한 번 한 것과 같은 성질은?¦멱등성¦비동기성¦캡슐화¦정규화¦PUT, DELETE는 멱등하게 만듭니다. POST는 중복 방지 번호를 따로 두기도 합니다.
`);

M.ai = read(String.raw`
1¦모델이 배우는 데 쓰는 자료를 무엇이라 하나요?¦학습 데이터¦시험 데이터¦메타데이터¦로그 데이터¦시험 데이터는 다 배운 뒤 실력을 잴 때 씁니다.
1¦사진마다 물건의 이름과 자리를 표시하는 일은?¦라벨링¦디버깅¦컴파일¦커밋¦라벨이 틀리면 모델도 틀리게 배웁니다.
1¦사진 한 장에 '고양이'라는 이름 하나를 붙이는 일은?¦이미지 분류¦객체 탐지¦음성 합성¦군집¦자리까지 찾으면 객체 탐지입니다.
1¦사람의 말을 글자로 바꾸는 기술은?¦STT¦TTS¦OCR¦RAG¦TTS는 글자를 말로, OCR은 그림 속 글자를 글로 바꿉니다.
1¦사진 속 글자를 읽어 글로 바꾸는 기술은?¦OCR¦TTS¦GPU¦NMS¦영수증이나 표지판을 읽을 때 씁니다.
1¦잘하면 상을 주고 못하면 벌을 주며 배우게 하는 방법은?¦강화학습¦지도학습¦비지도학습¦전이학습¦게임이나 로봇 움직임에 많이 씁니다.
1¦그래픽카드(GPU)가 딥러닝에 많이 쓰이는 까닭은?¦같은 계산을 한꺼번에 많이 할 수 있어서¦저장 공간이 커서¦CPU보다 어려운 계산을 정확하게 해서¦인터넷이 빨라서¦행렬 곱셈을 나눠서 동시에 합니다.
1¦그림과 글을 함께 이해하는 모델을 부르는 말은?¦멀티모달 모델¦회귀 모델¦선형 모델¦관계형 모델¦사진을 보고 답하는 VLM이 여기에 들어갑니다.
1¦챗봇이 앞에서 한 말을 이어 가려면 무엇을 함께 보내야 하나요?¦지난 대화 내용¦컴퓨터 이름¦모델의 크기¦화면 크기¦LLM은 요청마다 새로 시작하므로 앞의 말을 같이 보냅니다.
1¦한 번에 넣을 수 있는 글의 길이 한계를 무엇이라 하나요?¦컨텍스트 창¦학습률¦에폭¦해상도¦입력과 출력의 토큰을 합쳐 셉니다.
1¦?¦AI가 만든 답은 확인하지 않고 그대로 써도 된다.¦0¦그럴듯하게 틀릴 수 있어 중요한 것은 사람이 확인합니다.
1¦?¦학습 자료에 한쪽만 많으면 모델도 그쪽으로 치우칠 수 있다.¦1¦종류마다 고르게 모으는 것이 좋습니다.
1¦?¦모델을 쓰는 것(추론)은 학습하는 것보다 보통 계산이 적게 든다.¦1¦학습은 앞뒤로 여러 번 계산하며 가중치를 고칩니다.
2¦배치 크기를 크게 하면 가장 먼저 부족해지기 쉬운 것은?¦GPU 메모리¦인터넷 속도¦라벨 수¦모델 이름¦out of memory가 나면 배치나 사진 크기를 줄입니다.
2¦사진 크기(imgsz)를 키워 학습하면 보통 어떤가요?¦작은 물건을 더 잘 찾지만 느려진다¦항상 빨라진다¦라벨이 필요 없어진다¦색을 못 본다¦멀리 있는 큐브처럼 작은 것에 도움이 됩니다.
2¦여러 종류 가운데 하나를 맞히는 분류에서 주로 쓰는 손실 함수는?¦크로스 엔트로피¦평균 제곱 오차¦코사인 유사도¦IoU¦숫자를 맞히는 회귀는 평균 제곱 오차를 씁니다.
2¦시그모이드 함수의 출력 범위는?¦0과 1 사이¦-1과 1 사이¦0 이상 모두¦모든 수¦맞다/아니다의 확률처럼 볼 때 씁니다.
2¦CNN이 사진을 볼 때 하는 일은?¦작은 창을 옮겨 가며 모양의 특징을 찾는다¦글자를 하나씩 읽는다¦사진을 압축해 저장한다¦사진 전체의 평균 색 하나로 판단한다¦가장자리 같은 단순한 특징부터 점점 복잡한 것을 찾습니다.
2¦Transformer의 어텐션(attention)이 하는 일은?¦어느 낱말을 더 눈여겨볼지 정한다¦낱말의 수를 줄인다¦글자를 그림으로 바꾼다¦틀린 글자를 고친다¦멀리 떨어진 낱말의 관계도 볼 수 있습니다.
2¦프롬프트에 '모르면 모른다고 답하라'고 적는 까닭은?¦지어낸 답을 줄이려고¦답을 길게 하려고¦비용을 두 배로 쓰려고¦영어로 답하게 하려고¦완전히 막지는 못하므로 근거 문서도 함께 줍니다.
2¦LLM API의 요금이 늘어나는 가장 직접적인 까닭은?¦입력과 출력의 토큰이 많아서¦사용자가 화면을 오래 봐서¦서버의 시계가 빨라서¦파일 이름이 길어서¦긴 문서를 매번 통째로 넣으면 비용이 커집니다.
2¦RAG에서 벡터 DB가 하는 일은?¦질문과 뜻이 가까운 조각을 빨리 찾는다¦답을 문장으로 만든다¦사용자를 로그인시킨다¦질문을 짧게 고쳐 모델에 넘긴다¦Chroma, FAISS, pgvector 같은 것이 있습니다.
2¦아래 중 도구 호출(Function Calling)이 가장 어울리는 질문은?¦"지금 서울 기온은?"¦"파이썬이 뭐야?"¦"시를 한 편 써 줘"¦"이 글을 짧게 줄여 줘"¦지금 값은 모델이 알 수 없어 밖에서 가져와야 합니다.
2¦YOLO 학습 폴더에서 라벨 txt의 한 줄에 들어가는 것은?¦종류 번호와 상자의 가운데·크기¦사진의 이름과 날짜¦색의 이름¦점수와 순위¦종류 cx cy w h 순서이고, 0~1로 나눈 비율입니다.
2¦YOLO 라벨의 좌표를 0~1 비율로 적는 까닭은?¦사진 크기가 바뀌어도 그대로 쓸 수 있어서¦상자의 넓이를 모두 같게 만들려고¦음수를 쓰려고¦파일을 숨기려고¦가로와 세로로 나눈 값입니다.
2¦?¦검증 데이터로 학습하면 검증 점수를 믿을 수 있다.¦0¦이미 본 문제로 시험 보는 것과 같습니다.
2¦?¦라벨을 자동으로 달았다면 사람이 다시 보는 것이 좋다.¦1¦틀린 라벨을 그대로 배우기 때문입니다.
2¦?¦temperature가 높을수록 답이 더 다양해진다.¦1¦사실을 묻는 일에는 낮게 둡니다.
2¦>¦신경망이 한 번 배우는 순서대로 고르세요.¦자료 넣기 » 예측하기 » 손실 계산 » 거꾸로 전하기(역전파) » 가중치 고치기¦이것을 배치마다 되풀이합니다.
3¦혼동 행렬에서 '정상인데 불량이라고 한 것'은?¦거짓 양성(FP)¦거짓 음성(FN)¦참 양성(TP)¦참 음성(TN)¦불량을 양성으로 볼 때입니다. 놓친 불량이 FN입니다.
3¦점수 기준(conf)을 높이면 정밀도와 재현율은 보통 어떻게 되나요?¦정밀도는 오르고 재현율은 내린다¦둘 다 오른다¦둘 다 내린다¦정밀도는 내리고 재현율은 오른다¦확실한 것만 남아 틀림은 줄지만 놓치는 것이 늘어납니다.
3¦F1 점수는 무엇을 함께 보려고 쓰나요?¦정밀도와 재현율¦속도와 용량¦손실과 학습률¦입력과 출력 길이¦둘의 조화 평균이라 한쪽만 높으면 낮게 나옵니다.
3¦mAP50에서 50이 뜻하는 것은?¦IoU 0.5 이상이면 맞은 것으로 본다¦사진 50장으로 쟀다¦사진의 50%만 골라서 쟀다는 뜻이다¦종류가 50가지다¦mAP50-95는 기준을 0.5부터 0.95까지 바꿔 가며 평균 냅니다.
3¦이어 찍은 사진을 무작위로 학습용과 시험용에 나누면 생기는 문제는?¦거의 같은 사진이 양쪽에 있어 점수가 부풀려진다¦사진이 부족해진다¦라벨이 사라진다¦시험용 사진이 모자라 점수를 낼 수 없다¦찍은 묶음 단위로 나눕니다.
3¦새로 학습했더니 새 물건은 잘 찾는데 예전 물건을 못 찾습니다. 까닭으로 알맞은 것은?¦새 자료만 배워 예전 것을 잊었다¦모델이 너무 작아졌다¦사진이 너무 밝다¦GPU가 바뀌었다¦파국적 망각입니다. 예전 사진도 섞어서 배우게 합니다.
3¦5차 모델이 피규어를 자주 '빨간 큐브'라고 했습니다. 가장 알맞은 처방은?¦피규어를 따로 한 종류로 라벨해 배우게 한다¦빨간 큐브 사진을 지운다¦점수 기준을 0으로 낮춘다¦피규어가 찍힌 사진을 모두 빼고 다시 배우게 한다¦모르는 것을 아는 것 가운데 비슷한 쪽으로 답한 것입니다.
3¦RAG의 조각 수 k를 너무 크게 하면?¦관계없는 글이 섞이고 비용이 늘어난다¦답이 항상 정확해진다¦찾기가 안 된다¦벡터가 짧아진다¦너무 작으면 필요한 근거를 놓칩니다.
3¦LoRA의 좋은 점은?¦큰 모델의 일부만 조금 더해 적은 메모리로 다시 가르친다¦자료 없이 배울 수 있다¦모델을 글자로 바꾼다¦학습 자료 없이도 원하는 말투를 배우게 할 수 있다¦원래 가중치는 그대로 두고 작은 층을 더해 배웁니다.
3¦AI 판정이 애매할 때 사람에게 넘기는 방식을 부르는 말은?¦휴먼 인 더 루프¦엔드 투 엔드¦제로샷¦오토스케일링¦우리 팀도 로봇이 애매하면 AI가 의견을 내고 사람이 정합니다.
3¦클라우드 AI가 안 될 때 로컬 모델로 바꿔 쓰게 해 두는 것은?¦폴백(대체 경로)¦오버피팅¦토큰화¦샤딩¦바뀌면 답의 품질이 달라질 수 있으니 어느 모델이 답했는지 기록합니다.
3¦?¦사람이 정한 정답과 LLM의 답을 견줄 시험 문제를 만들어 두면 프롬프트를 고칠 때 도움이 된다.¦1¦고친 뒤 좋아졌는지 숫자로 볼 수 있습니다.
3¦?¦모델이 0.9점이라고 하면 실제로 90% 맞는다는 뜻이다.¦0¦점수는 모델의 자신감일 뿐이라 실제 자료로 재 봐야 합니다.
3¦=¦Ollama에 물을 때 쓰는 기본 포트를 채우세요.¦11434¦내 PC 안에서만 열려 있는 것이 기본입니다.¦¦http://localhost:____/api/chat
3¦=¦가장 큰 확률의 종류 번호를 고르세요. (넘파이)¦argmax¦값이 아니라 자리 번호를 줍니다.¦2¦label = np.____(probs)
3¦=¦학습할 때 뉴런 30%를 쉬게 하세요. (Keras)¦Dropout¦쓸 때(추론)는 모두 켜집니다.¦2¦model.add(____(0.3))
3¦=¦검증 손실이 5번 동안 나아지지 않으면 멈추게 하세요. (ultralytics)¦patience¦학습 자료만 외우기 전에 멈춥니다.¦2¦model.train(data='data.yaml', epochs=100, ____=5)
3¦=¦학습용과 시험용을 8:2로 나누세요. (scikit-learn)¦test_size¦random_state를 정하면 늘 같게 나뉩니다.¦2¦train_test_split(X, y, ____=0.2)
4¦=¦YOLO 결과 r에서 첫 번째 상자의 점수를 꺼내세요. (r.boxes 사용, 숫자로 바꾸지 않아도 됨)¦r.boxes.conf[0] ;; r.boxes[0].conf¦xyxy는 자리, cls는 종류 번호입니다.¦2
4¦=¦학습된 best.pt로 폴더 imgs의 사진을 찾는 명령을 쓰세요. (yolo 명령, model 다음 source)¦yolo predict model=best.pt source=imgs ;; yolo detect predict model=best.pt source=imgs¦결과는 runs 폴더에 저장됩니다.
4¦=¦data.yaml로 yolo11s.pt를 50에폭 학습시키는 명령을 쓰세요. (yolo 명령, data, model, epochs 순서)¦yolo train data=data.yaml model=yolo11s.pt epochs=50 ;; yolo detect train data=data.yaml model=yolo11s.pt epochs=50¦작은 모델일수록 빠르고 조금 덜 정확합니다.
4¦=¦환경 변수 OPENAI_API_KEY를 파이썬에서 꺼내세요. (os.environ 대괄호 방식)¦os.environ['OPENAI_API_KEY']¦없으면 오류가 나서 빠뜨린 것을 바로 알 수 있습니다.¦2
4¦=¦로컬 LLM에게 보낼 메시지 리스트를 쓰세요. (user가 '안녕'이라고 말함, 한 개)¦[{'role': 'user', 'content': '안녕'}]¦역할과 내용을 짝지은 딕셔너리의 리스트입니다.¦2
4¦불량 100개 가운데 90개를 찾았고, 불량이라고 한 것은 모두 120개입니다. 정밀도와 재현율은?¦75%, 90%¦90%, 75%¦83%, 90%¦75%, 83%¦정밀도 90/120, 재현율 90/100입니다.
4¦모델 A는 재현율 95%·정밀도 60%, B는 재현율 70%·정밀도 95%입니다. 불량을 놓치면 큰일이고 사람이 다시 확인할 수 있다면?¦A를 쓰고 걸린 것을 사람이 본다¦B를 쓰고 끝낸다¦둘 다 쓰지 않는다¦정확도만 보고 고른다¦놓치지 않는 쪽을 고르고, 잘못 걸린 것은 사람이 거릅니다.
4¦사용자가 올린 글을 요약하는 기능에서 비밀 값이 새지 않게 하는 가장 확실한 방법은?¦비밀 값을 프롬프트에 아예 넣지 않는다¦"말하지 마"라고 적는다¦대문자로 적는다¦답을 짧게 한다¦모델에 준 것은 언젠가 나올 수 있다고 봅니다.
`);

M.git = read(String.raw`
1¦커밋 기록을 보는 명령은?¦git log¦git list¦git show-all¦git record¦한 줄씩 보려면 --oneline을 붙입니다.
1¦내 PC에 있는 가지 목록을 보는 명령은?¦git branch¦git tree¦git list¦git fork¦앞에 *가 붙은 것이 지금 가지입니다.
1¦GitHub는 무엇인가요?¦git 저장소를 인터넷에 두고 함께 쓰는 곳¦git을 만든 사람¦커밋을 만들어 주는 PC용 프로그램¦리눅스의 한 종류¦git은 도구, GitHub는 그 저장소를 올려 두는 서비스입니다.
1¦저장소에서 처음 읽어 볼 안내 파일의 이름은?¦README.md¦INDEX.txt¦START.md¦HELP.html¦무엇을 하는 저장소인지, 어떻게 실행하는지 적습니다.
1¦커밋 설명으로 가장 좋은 것은?¦배터리가 낮을 때 경고가 안 뜨던 오류 고침¦2026년 12월 21일 오후에 고친 파일들¦asdf¦마지막 최종 진짜최종¦무엇을 왜 바꿨는지 한 줄로 적습니다.
1¦리눅스에서 파일의 이름을 바꾸는 명령은?¦mv¦rn¦cp¦cd¦mv 옛이름 새이름 으로 씁니다. 옮기기와 같은 명령입니다.
1¦리눅스에서 맨 위 폴더를 나타내는 기호는?¦/¦~¦.¦..¦~는 홈, .은 지금 폴더, ..은 한 단계 위입니다.
1¦파일이 길 때 한 화면씩 넘겨 보는 명령은?¦less¦echo¦touch¦kill¦q를 누르면 나옵니다.
1¦터미널에서 앞서 친 명령을 다시 불러오는 키는?¦위쪽 화살표¦Esc¦F1¦Ctrl + S¦history로 목록을 볼 수도 있습니다.
1¦터미널에서 파일 이름을 저절로 채워 주는 키는?¦Tab¦Enter¦Shift¦Home¦오타를 줄여 줍니다.
1¦우분투에서 프로그램을 설치하는 도구는?¦apt¦pip만¦npm¦brew¦pip은 파이썬 라이브러리, npm은 JavaScript 라이브러리용입니다.
1¦?¦git은 인터넷이 없어도 커밋할 수 있다.¦1¦기록은 내 PC에 남고, push할 때만 인터넷이 필요합니다.
1¦?¦점(.)으로 시작하는 리눅스 파일은 ls에 바로 보인다.¦0¦숨은 파일이라 ls -a로 봅니다.
1¦?¦PR을 열면 바로 main에 합쳐진다.¦0¦보고 확인한 사람이 머지해야 합쳐집니다.
2¦마지막 커밋의 설명을 잘못 적었습니다. 아직 push하지 않았다면?¦git commit --amend¦git commit --undo¦git push --amend¦git log --edit¦이미 올린 커밋이면 기록이 달라지므로 조심합니다.
2¦add로 담은 파일을 다시 빼려면? (수정한 내용은 그대로)¦git restore --staged 파일¦git commit --staged 파일¦git clean 파일¦git revert 파일¦담은 것만 취소되고 고친 내용은 남습니다.
2¦고친 파일을 마지막 커밋 상태로 되돌리는 git restore 파일 을 쓸 때 주의할 점은?¦저장하지 않은 수정이 사라진다¦다른 파일도 지워진다¦원격이 바뀐다¦가지가 사라진다¦되살릴 수 없으니 먼저 git diff로 봅니다.
2¦HEAD는 무엇을 가리키나요?¦지금 내가 보고 있는 커밋¦가장 오래된 커밋¦원격 저장소¦가장 큰 파일¦보통 지금 가지의 맨 끝입니다.
2¦누가 어느 줄을 언제 고쳤는지 보는 명령은?¦git blame¦git who¦git diff¦git stash¦까닭을 물어볼 사람과 커밋을 찾을 때 씁니다.
2¦fork와 clone의 차이는?¦fork는 GitHub에 내 사본을, clone은 내 PC에 사본을 만든다¦fork가 더 빠르다¦clone은 읽기만 된다¦fork는 내 PC에, clone은 GitHub에 사본을 만든다¦남의 공개 저장소에 기여할 때 fork한 뒤 PR을 보냅니다.
2¦이슈(issue)는 무엇에 쓰나요?¦할 일이나 버그를 적고 이야기한다¦코드를 합친다¦비밀번호를 저장한다¦서버를 켠다¦PR과 이어 두면 어떤 문제를 풀었는지 남습니다.
2¦git tag는 주로 언제 붙이나요?¦발표판이나 배포판처럼 기억할 커밋에¦커밋 설명을 길게 적고 싶을 때¦충돌이 났을 때¦가지를 지울 때¦v1.0처럼 이름을 붙여 다시 찾기 쉽게 합니다.
2¦리눅스에서 파일 안의 줄 수를 세는 것은?¦wc -l¦ls -l¦cat -l¦rm -l¦wc는 줄, 낱말, 글자 수를 셉니다.
2¦지금 폴더 아래에서 이름이 .log로 끝나는 파일을 찾는 명령은?¦find . -name "*.log"¦grep *.log¦ls find log¦cat *.log¦grep은 파일의 내용을, find는 파일을 찾습니다.
2¦명령을 뒤에서 돌리고 터미널을 계속 쓰려면 끝에 무엇을 붙이나요?¦&¦|¦>¦#¦창을 닫아도 돌게 하려면 nohup이나 tmux를 씁니다.
2¦$HOME, $PATH처럼 $로 시작하는 것은?¦환경 변수¦실행 파일¦주석¦숨은 폴더¦echo $PATH로 값을 볼 수 있습니다.
2¦PATH에 없는 폴더의 run.sh를 실행하려면?¦./run.sh¦run.sh¦/run.sh¦~run.sh¦지금 폴더라고 ./를 붙여 알려 줍니다.
2¦?¦git pull은 충돌이 날 수 있다.¦1¦받아서 합치기까지 하기 때문입니다.
2¦?¦커밋을 작게 나누면 되돌리거나 살펴보기 쉽다.¦1¦한 가지 일마다 하나씩 커밋합니다.
2¦?¦sudo rm -r 은 물어보지 않고 지울 수 있어 조심해야 한다.¦1¦관리자 권한이라 중요한 파일도 지워집니다.
2¦>¦팀 저장소를 처음 받아 일을 시작하는 순서대로 고르세요.¦git clone » 폴더로 들어가기 » 내 가지로 옮기기 » 고치고 커밋 » push¦main에서 바로 고치지 않습니다.
3¦merge와 rebase의 차이로 맞는 것은?¦rebase는 내 커밋을 새 기준 뒤에 다시 붙여 기록이 한 줄이 된다¦rebase는 충돌이 나지 않는다¦merge는 커밋을 지운다¦merge는 충돌이 나지 않고 rebase만 충돌이 날 수 있다¦이미 남과 나눠 쓰는 커밋은 rebase하지 않습니다.
3¦실수로 reset --hard 한 커밋을 되찾을 때 먼저 볼 것은?¦git reflog¦git status¦git remote¦git tag¦HEAD가 지나온 자리가 남아 있어 커밋 번호를 찾을 수 있습니다.
3¦다른 가지의 커밋 하나만 골라 가져오는 명령은?¦git cherry-pick¦git pull¦git stash¦git clone¦필요한 고침 하나만 옮길 때 씁니다.
3¦어느 커밋부터 고장 났는지 반씩 나눠 찾는 명령은?¦git bisect¦git blame¦git log¦git split¦좋았던 커밋과 나쁜 커밋을 알려 주면 가운데부터 확인합니다.
3¦줄 끝이 LF와 CRLF로 달라 파일 전체가 바뀐 것으로 보일 때 정해 두는 파일은?¦.gitattributes¦.gitignore¦.bashrc¦README.md¦윈도우와 리눅스의 줄 끝이 달라 생기는 일입니다.
3¦git에 큰 영상 파일을 계속 올리면 생기는 문제는?¦지워도 기록에 남아 저장소가 계속 커진다¦영상이 저절로 압축돼 화질이 나빠진다¦가지가 사라진다¦영상이 흐려진다¦큰 파일은 따로 두고 위치만 적습니다.
3¦셸 스크립트 첫 줄 #!/bin/bash 의 뜻은?¦이 파일을 bash로 실행하라¦bash를 설치하라¦주석이라 뜻이 없다¦관리자 권한을 달라¦셔뱅이라고 합니다. 파이썬이면 #!/usr/bin/env python3입니다.
3¦ps aux | grep python | wc -l 이 실제보다 하나 많게 나올 수 있는 까닭은?¦grep python 자신도 목록에 있어서¦wc가 0부터 세서¦ps가 두 번 돌아서¦ps가 끝난 프로그램까지 보여 줘서¦grep -v grep을 넣거나 pgrep을 씁니다.
3¦2>&1 의 뜻은?¦오류 글도 보통 출력과 같은 곳으로 보낸다¦보통 출력을 버리고 오류 글만 남긴다¦파일 2개로 나눈다¦오류를 지운다¦1은 보통 출력, 2는 오류 출력입니다.
3¦chmod 777을 함부로 쓰면 안 되는 까닭은?¦아무나 고치고 실행할 수 있어서¦파일이 커져서¦파일이 숨겨져서¦되돌릴 수 없어서¦필요한 만큼만 줍니다. 비밀 키 파일은 600이 알맞습니다.
3¦systemctl restart와 enable의 차이는?¦restart는 지금 다시 켜기, enable은 부팅할 때 저절로 켜기¦restart는 부팅할 때, enable은 지금¦restart는 설정 읽기, enable은 지금 바로 켜기¦enable은 파일을 지운다¦둘 다 필요하면 enable --now를 씁니다.
3¦cron에 '0 3 * * *'라고 적으면 언제 실행되나요?¦매일 새벽 3시¦3분마다¦매월 3일¦매주 수요일¦분, 시, 일, 월, 요일 순서입니다.
3¦ssh 키로 접속할 때 서버에 올려 두는 것은?¦공개 키¦개인 키¦비밀번호¦둘 다¦개인 키는 내 PC에만 두고 누구에게도 주지 않습니다.
3¦?¦git merge가 충돌했을 때 git merge --abort로 합치기 전으로 돌아갈 수 있다.¦1¦어떻게 풀지 모르겠으면 멈추고 묻습니다.
3¦?¦비공개 저장소에 올린 비밀 키는 폐기하지 않아도 된다.¦0¦볼 수 있는 사람과 도구가 늘어납니다. 올렸다면 새로 만듭니다.
3¦=¦마지막 커밋을 반대로 되돌리는 새 커밋을 만드세요.¦revert¦기록을 지우지 않아 이미 올린 커밋에도 안전합니다.¦¦git ____ HEAD
3¦=¦두 가지의 차이를 보세요. (main과 robot2)¦diff¦앞을 기준으로 뒤에서 바뀐 것을 보여 줍니다.¦¦git ____ main robot2
3¦=¦이미 올린 .env를 저장소에서만 빼고 내 PC에는 남기세요.¦--cached¦옛 기록에는 남아 있으니 키는 새로 만듭니다.¦¦git rm ____ .env
3¦=¦폴더와 그 안의 폴더까지 한 번에 만드세요.¦-p¦중간 폴더가 없어도 함께 만듭니다.¦¦mkdir ____ a/b/c
3¦=¦app.log에서 ERROR 줄의 개수만 세세요.¦-c¦wc -l을 이어 쓰는 것과 같습니다.¦¦grep ____ ERROR app.log
4¦=¦지금 폴더 아래 모든 .py 파일에서 TODO를 찾아 줄 번호까지 보세요. (grep, -rn, --include 사용)¦grep -rn --include="*.py" TODO . ;; grep -rn TODO --include="*.py" . ;; grep -rn --include=*.py TODO . ;; grep -rn TODO . --include="*.py"¦-r은 안쪽까지, -n은 줄 번호입니다.
4¦=¦내 가지에서 바꾼 파일의 이름만 origin/main과 견줘 보세요.¦git diff --name-only origin/main¦PR에 엉뚱한 파일이 들어갔는지 볼 때 좋습니다.
4¦=¦최근 커밋 5개만 한 줄씩 보세요.¦git log --oneline -5 ;; git log -5 --oneline ;; git log --oneline -n 5¦숫자로 개수를 정합니다.
4¦=¦지금 켜져 있는 포트와 프로그램을 보세요. (리눅스 ss, 옵션 -tlnp)¦ss -tlnp ;; sudo ss -tlnp¦t는 TCP, l은 듣는 것, n은 숫자, p는 프로그램입니다.
4¦=¦data 폴더가 쓰는 전체 용량을 읽기 쉬운 단위로 보세요.¦du -sh data ;; du -sh data/¦-s는 합계만, -h는 읽기 쉬운 단위입니다.
4¦=¦data 폴더를 data.tar.gz로 묶어 압축하세요.¦tar -czf data.tar.gz data ;; tar czf data.tar.gz data ;; tar -czvf data.tar.gz data¦c는 만들기, z는 gzip, f는 파일 이름입니다. 풀 때는 xzf입니다.
4¦=¦a.txt를 서버 host의 /tmp로 복사하세요. (사용자 이름 user, scp)¦scp a.txt user@host:/tmp ;; scp a.txt user@host:/tmp/¦콜론 뒤가 서버 안의 위치입니다.
4¦=¦my-app 서비스의 기록을 계속 보세요. (journalctl)¦journalctl -u my-app -f ;; sudo journalctl -u my-app -f ;; journalctl -fu my-app¦-u는 서비스 이름, -f는 따라 보기입니다.
4¦=¦GitHub 도구(gh)로 열린 PR 목록을 보세요.¦gh pr list¦번호, 제목, 가지가 나옵니다.
4¦=¦가지 robot2의 원격 사본을 최신으로 받기만 하세요. (origin)¦git fetch origin robot2¦내 파일은 바뀌지 않습니다.
4¦동료가 강제 push를 해서 내 가지와 원격이 갈라졌습니다. 가장 먼저 할 일은?¦멈추고 내 커밋을 다른 가지로 남겨 둔 뒤 이야기한다¦git reset --hard로 원격과 똑같이 맞춘다¦저장소를 지우고 새로 받는다¦그냥 pull을 되풀이한다¦남겨 두면 어느 쪽으로든 되돌릴 수 있습니다.
4¦배포한 뒤 문제가 생겼습니다. 팀에서 가장 안전하고 빠른 방법은?¦문제의 머지를 revert 하는 PR을 연다¦서버 파일을 직접 고친다¦main을 옛 커밋으로 강제 push한다¦모두의 가지를 지운다¦기록이 남고 누구나 같은 상태가 됩니다. 까닭은 그다음에 찾습니다.
`);

M.robot = read(String.raw`
1¦이번 프로젝트에서 재활용품을 대신하는 물건은?¦색 큐브¦종이컵¦캔¦플라스틱 병¦실제 재질을 가려내지 않고 색으로 대신합니다.
1¦불량품을 나타내는 표시는?¦X 표시¦별 표시¦동그라미¦숫자¦X가 그려진 큐브를 불량으로 봅니다.
1¦관제 화면을 만드는 데 쓰는 것은?¦React¦Django 템플릿¦엑셀¦RViz¦서버는 FastAPI, DB는 PostgreSQL입니다.
1¦로봇이 할 수 있게 정한 다섯 동작에 들지 않는 것은?¦fly¦move¦pick¦inspect¦move, snap, pick, inspect, place 다섯 가지입니다.
1¦동작 snap이 하는 일은?¦멈춰서 사진을 찍는다¦물건을 집는다¦물건을 놓는다¦지도를 지운다¦순찰 지점에서 통로에 물건이 있는지 볼 때 씁니다.
1¦동작 inspect가 하는 일은?¦집은 물건을 살펴 X 표시 점수를 낸다¦배터리를 잰다¦순찰 지점의 사진을 찍어 보낸다¦바퀴를 닦는다¦애매하면 물건을 든 채 기다립니다.
1¦작업의 급한 정도, 색, 개수를 골라 지시하는 사람은?¦운영자¦로봇¦현장 정지 담당¦DB¦운영자는 관제 화면에서 지시합니다.
1¦현장 정지 담당이 시험 전에 꼭 알아야 하는 것은?¦로봇 전원 스위치의 위치¦DB 비밀번호¦커밋 번호¦발표 순서¦멈추지 않으면 바로 전원을 끌 수 있어야 합니다.
1¦두 로봇이 같이 쓰는 지도를 무엇이라 부르나요?¦기준 지도¦연습 지도¦가상 지도¦후보 지도¦하나를 함께 써야 좌표가 서로 맞습니다.
1¦공용 통로에 들어가려면 로봇이 관제에서 받아야 하는 것은?¦통로 열쇠(허락)¦새 지도¦새 이름¦사진¦열쇠는 하나라서 한 대만 들어갑니다.
1¦작업 결과에서 done의 뜻은?¦끝남¦실패¦취소¦대기¦failed는 실패, cancelled는 취소입니다.
1¦큐브의 색이 아닌 것은?¦노랑¦빨강¦파랑¦초록¦노란색은 불량함 상자에만 있습니다.
1¦팀 저장소의 main에 바로 push해도 되나요?¦안 된다. 자기 가지에서 PR로¦된다. 커밋 설명만 잘 적으면 된다¦문서만 된다¦아침에만 된다¦합치는 것은 팀장과 부팀장이 합니다.
1¦?¦관제 화면은 서버를 거치지 않고 로봇에 직접 명령한다.¦0¦화면 → 서버 → 로봇 순서입니다. 서버가 확인하고 기록합니다.
1¦?¦로봇이 움직이는 사진·영상에 사람이 찍혔으면 가리거나 뺀다.¦1¦저장소와 공개 페이지 모두 같습니다.
1¦?¦확인하지 못한 것은 "확인하지 못했다"고 적는 것이 팀 규칙이다.¦1¦실패도 실패라고 적습니다.
2¦작업을 지시한 뒤 거치는 상태의 순서는?¦queued → assigned → running → done¦assigned → queued → done → running¦running → queued → assigned → done¦queued → running → assigned → done¦지시됨, 로봇 정해짐, 하는 중, 끝입니다.
2¦작업이 멈춤이나 판정 때문에 잠시 서 있을 때의 작업 상태는?¦paused¦waiting¦failed¦idle¦waiting은 작업이 아니라 로봇의 상태입니다.
2¦관제가 새 작업을 자동으로 줄 로봇을 고르는 기준은?¦쉬고 있고 배터리가 7.0 V 이상¦가장 최근에 산 로봇¦번호가 큰 로봇¦가장 빠른 로봇¦운영자가 바꿀 수도 있습니다.
2¦집기에 몇 번 실패하면 grasp_fail을 보고하나요?¦3번¦1번¦5번¦10번¦그 전에는 다시 집어 봅니다.
2¦길에서 장애물을 만난 로봇이 가장 먼저 하는 일은?¦멈춘다¦밀고 간다¦작업을 취소한다¦뒤로 끝까지 간다¦멈춘 뒤 옆으로 돌아가고, 못 돌면 blocked를 보고합니다.
2¦이미 끝낸 작업 번호를 또 받으면 로봇은?¦다시 하지 않고 그때의 결과만 보낸다¦처음부터 한 번 더 한다¦아무 답도 하지 않고 버린다¦새 번호를 붙여서 한다¦연결이 흔들려 다시 보낸 것일 수 있습니다. 하고 있는 번호를 또 받으면 받았다는 답(accept)만 다시 보냅니다.
2¦불량품이 나오면 관제가 자동으로 하는 일은?¦같은 색 작업을 다시 만든다¦로봇을 끈다¦다른 색으로 바꾼다¦지도를 새로 만든다¦목표 개수를 채우기 위해서이고, 원래 작업을 가리켜 둡니다.
2¦로봇이 관제 서버에 먼저 접속하게 한 까닭으로 알맞은 것은?¦로봇을 밖에서 들어올 수 있게 열지 않아도 돼서¦로봇이 DB에 직접 기록할 수 있어서¦서버는 접속을 할 수 없어서¦DB가 필요 없어서¦공유기 설정을 바꾸지 않아도 됩니다.
2¦사진 원본은 어디에 두고 DB에는 무엇을 적나요?¦사진 저장소(S3)에 두고 DB에는 그 위치(키)를¦DB에 사진을 통째로¦로봇에만 두고 아무것도 안 적음¦DB에 사진을 통째로 넣고 로봇에는 이름을¦DB가 커지지 않습니다.
2¦판정 기록에 decided_by를 남기는 까닭은?¦로봇·AI·사람 중 누가 정했는지 알려고¦사진 크기를 알려고¦로봇 이름을 바꾸려고¦판정에 걸린 시간을 재려고¦나중에 틀린 판정의 원인을 찾을 수 있습니다.
2¦자율로 움직일 때의 속도 한도는? (인터락 목록)¦0.25 m/s¦0.5 m/s¦1.0 m/s¦2.0 m/s¦사람이 조종할 때 한도(0.5)의 절반입니다.
2¦앞쪽 물체가 몇 m보다 가까우면 전진을 멈추나요?¦0.3 m¦0.03 m¦1 m¦3 m¦라이다로 재고, 두 로봇 모두 항상 켜 둡니다.
2¦서보가 몇 도(℃)가 되면 그 서보의 명령을 막나요?¦65℃¦45℃¦55℃¦90℃¦55℃부터는 팔을 올리지 않습니다.
2¦서보가 걸린 채 몇 초가 지나면 보호 프로그램이 명령을 막나요?¦6초¦1초¦30초¦60초¦계속 힘을 주면 타 버릴 수 있습니다.
2¦가상 로봇 sim1, sim2의 쓰임은?¦실제 로봇 없이 관제와 주고받기를 시험한다¦실제 로봇을 조종한다¦사진을 저장한다¦실제 로봇이 고장 나면 대신 물건을 옮긴다¦같은 형식의 메시지를 보내 화면과 서버를 먼저 만듭니다.
2¦?¦관제가 받은 로봇의 마지막 상태는 연결이 끊긴 뒤에도 지금 상태라고 믿어도 된다.¦0¦'연결 끊김'으로 보여 주고 옛 값은 참고만 합니다.
2¦?¦비상정지는 화면의 버튼이 기본이고 실제 스위치는 보조다.¦0¦반대입니다. 실제 버튼과 정지 담당이 기본입니다.
2¦>¦판정이 '불량'일 때의 흐름을 순서대로 고르세요.¦집기 » 살펴보기(inspect) » 불량으로 정함 » 불량함에 놓기 » 같은 색 작업 다시 만들기¦다시 만든 작업은 원래 작업 번호를 가리킵니다.
3¦아래 상태 메시지를 받은 관제가 새 작업을 보내면?##{"type":"state","robot_id":"robot1",\n "state":"idle","ctrl":"local","stop":[],"localized":true}¦reject(local)¦accept¦reject(busy)¦reject(no_pose)¦쉬고 있지만 정비 화면이 제어권을 가지고 있습니다.
3¦아래 상태에서 로봇이 작업을 거절하는 이유는?##{"type":"state","robot_id":"robot2",\n "state":"idle","ctrl":"control","stop":["E12"],"localized":true}¦stopped¦busy¦local¦bad_step¦서보 과열(E12)로 정지가 걸려 있습니다.
3¦아래 단계 결과를 바르게 읽은 것은?##{"type":"event","kind":"step","step":1,\n "action":"pick('red cube')","result":"fail",\n "reason":"not_found","retry":0}¦빨간 큐브를 찾지 못했다¦빨간 큐브를 집다 놓쳤다¦빨간 상자가 없다¦두 번 만에 집었다¦집다 놓치면 grasp_fail입니다.
3¦정지했다가 넷째 단계(번호 3)부터 이어서 시키려면 작업 지시의 어느 칸을 쓰나요?¦from_step¦retry¦seq¦layout_ver¦단계 번호는 0부터 세므로 넷째가 3입니다. 처음부터면 0입니다.
3¦로봇이 다시 접속하면 seq는 어떻게 되나요?¦1부터 다시 센다¦끊기기 전 번호를 이어 간다¦항상 0이다¦관제가 정해 준다¦접속마다 hello부터 새로 시작합니다.
3¦heartbeat와 0.5초마다 오는 state를 메시지 기록 표에 남기지 않는 까닭은?¦양이 너무 많아 DB가 커져서¦비밀이라서¦형식이 달라서¦로봇마다 이름이 달라서¦나머지 메시지는 모두 남깁니다.
3¦그리퍼 값이 없는 물건이 레시피에 있을 때 관제가 띄우는 번호는?¦E13¦E3¦E8¦E17¦E17은 보정이 없거나 오래됨입니다.
3¦보정값이 오래되었다고 보는 기준은? (임시 값)¦7일¦1일¦30일¦1년¦넘으면 E17로 알립니다.
3¦장애물이 남아 있는 통로를 지나는 작업에 대해 관제는?¦내보내지 않는다¦빨리 지나가게 한다¦두 대를 함께 보낸다¦속도만 낮춘다¦치운 것을 확인한 뒤 내보냅니다(F17).
3¦정비 화면이 좌표를 기록했습니다. 바로 작업에 쓰이지 않는 까닭은?¦후보로 올라가고 관제에서 등록해야 해서¦좌표는 로봇만 쓸 수 있어서¦화면을 껐다 켜야 해서¦지도가 지워져서¦기준 지도 지문이 맞는지 보고 등록합니다.
3¦로봇 한 대에 진행 중 작업이 둘 생기지 않게 마지막으로 막는 곳은?¦DB의 유일 조건¦화면의 버튼¦사람의 기억¦로봇의 카메라¦서버 코드에 빈틈이 있어도 DB가 두 번째를 거절합니다.
3¦실적(성공률)을 셀 때 mode가 real인 것만 세는 까닭은?¦시뮬레이션 결과가 섞이면 실제 성공률이 아니라서¦sim은 기록되지 않아서¦real이 더 많아서¦시뮬레이션은 언제나 실패로 기록돼서¦시험 기록은 남기되 따로 봅니다.
3¦옛 패널에 있던 속도 한도를 로봇 쪽으로 옮겨야 하는 까닭은?¦브라우저가 꺼지거나 다른 길로 명령이 와도 지켜야 해서¦패널에서는 속도를 숫자로 보여 줄 수 없어서¦화면 자리가 모자라서¦DB에 저장하려고¦수업 예제 코드로 바꾸면 패널의 장치는 따라오지 않습니다.
3¦맡은 구역 나누기 다음 단계의 충돌 방지 방법은?¦두 로봇의 거리를 보고 가까우면 한 대가 멈춘다¦두 로봇의 속도 한도를 서로 다르게 정한다¦속도를 두 배로 한다¦지도를 두 개로 나눈다¦그다음 단계가 갈 길을 미리 알리는 길 예약입니다.
3¦?¦두 로봇이 서로 다른 지도를 쓰더라도 관제가 전해 준 상대 위치로 거리를 지킬 수 있다.¦0¦같은 기준 지도, 같은 기준점일 때만 뜻이 있습니다.
3¦?¦AI 판정이 로봇에게 직접 움직이라고 명령할 수 있다.¦0¦사진 판정만 돕고 명령은 만들지 않습니다(A3).
3¦>¦로봇이 통로를 지나는 순서대로 고르세요.¦통로 앞에 멈춤 » zone.request로 열쇠를 달라고 함 » 열쇠를 기다림(waiting) » cmd.zone(grant true) 받음 » 통로 지나감 » zone.release 보냄¦관제와 끊기면 통로 앞에서 멈춥니다.
3¦=¦작업을 받았다는 답의 종류를 채우세요.¦accept¦받지 못하면 reject와 reason을 보냅니다.¦¦{"type": "____", "task_id": "T-0001", "robot_id": "robot1"}
3¦=¦작업이 끝났다는 결과를 채우세요.¦done¦failed이면 reason도 붙입니다.¦¦{"type": "result", "task_id": "T-0001", "result": "____"}
3¦=¦지도 없이 시험할 때의 선별 동작 목록에서 빈 곳을 채우세요.¦place¦지도가 없으면 move를 뺍니다.¦¦["pick('red cube')", "____('red box')"]
3¦=¦이 로봇이 지도 위 자기 위치를 아는지 알려 주는 칸을 채우세요.¦localized¦false이면 작업을 받지 않습니다.¦¦{"type": "state", "robot_id": "robot2", "____": false}
4¦관제가 1호기에 cmd.stop을 보낸 직후 연결이 끊겼습니다. 다시 붙은 로봇의 정지 원인은?¦STOP과 E8¦E8만¦STOP만¦없음¦끊기면서 E8이 더해지고, 둘 다 풀려야 움직입니다.
4¦로봇이 판정을 오래 기다리는 동안 다시 확인해야 하는 것은?¦배터리 전압¦커밋 기록¦화면 색¦지도 이름¦물건을 든 채 서 있어도 전기를 씁니다(S10).
4¦두 로봇을 켜자 1호기 버튼에 2호기도 움직였습니다. 가장 먼저 의심할 것은?¦ROS_DOMAIN_ID가 같다¦배터리가 같다¦지도가 다르다¦카메라가 두 대다¦바로 정지하고, 번호를 바꾼 뒤 노드 목록에 상대가 안 보이는지 봅니다.
4¦정지 시험이 5번 가운데 4번 성공했습니다. 다음 행동은?¦멈추고 알린 뒤 원인을 찾는다¦80%라 통과로 적는다¦바닥에서 더 해 본다¦5번을 새로 해서 좋은 것만 적는다¦정지는 한 번이라도 실패하면 통과가 아닙니다.
4¦시뮬레이션 모드에서 로봇 설정이 기준과 다릅니다(E14). 관제의 행동은?¦알리기만 하고 작업은 준다¦작업을 막는다¦설정을 고친다¦로봇을 지운다¦실제 모드에서는 작업을 주지 않습니다.
4¦화면이 cmd.estop을 보낼 때 robot_id를 all로 하는 까닭은?¦어느 로봇이 위험한지 따질 틈 없이 모두 세우려고¦한 대씩은 보낼 수 없어서¦한 대에만 보내면 관제가 오류로 막아서¦두 로봇의 이름이 같아서¦멈추는 쪽은 넓게 하는 것이 안전합니다.
4¦장부(DB)가 느려졌을 때 관제 서버의 heartbeat가 늦어지지 않게 하려면?¦DB에 쓰는 일을 따로 떼어 기다리지 않게 한다¦DB를 두 번 쓴다¦heartbeat를 10초로 늘린다¦로봇을 한 대만 쓴다¦heartbeat가 1초 늦으면 로봇이 멈추기 때문입니다.
4¦레시피의 hi를 0.75에서 0.95로 올리면?¦로봇이 스스로 정하는 정상이 줄고 물어보는 일이 늘어난다¦불량이 모두 사라진다¦로봇이 정상으로 정하는 것이 늘고 물어보는 일이 준다¦애매한 것이 줄어든다¦확실한 것만 정상으로 두니 사람이 볼 것이 많아집니다.
4¦=¦두 로봇을 켠 뒤 저장된 옛 목록 대신 지금 떠 있는 노드를 찾으세요.¦ros2 node list --no-daemon¦상대 로봇의 노드가 보이면 번호가 겹친 것입니다.
4¦=¦지금 떠 있는 노드 가운데 joystick이 든 것만 보세요. (--no-daemon 없이)¦ros2 node list | grep joystick¦아무것도 안 나와야 조종기 노드가 꺼진 것입니다.
`);

M.old = read(String.raw`
1¦로봇이 지도를 그리면서 동시에 자기 위치를 찾는 기술의 이름은?¦SLAM¦YOLO¦RAG¦MERGE¦Simultaneous Localization and Mapping입니다.
1¦ROS 2에서 관련된 노드와 파일을 묶어 두는 단위는?¦패키지¦토픽¦프레임¦태그¦ros2 run 패키지 노드 로 실행합니다.
1¦LanderPi의 카메라가 색과 함께 잴 수 있는 것은?¦물체까지의 거리(깊이)¦물체의 무게(그램)¦무게¦소리¦깊이 카메라라서 화면의 점마다 거리를 압니다.
1¦로봇 팔 끝에서 물건을 잡는 부분은?¦그리퍼¦라이다¦바퀴¦보드¦손가락 두 개를 벌리고 닫습니다.
1¦로봇 팔의 관절을 정한 각도로 돌리는 부품은?¦서보 모터¦카메라¦배터리¦라이다¦번호(ID)마다 관절 하나를 맡습니다.
1¦rosbridge가 하는 일은?¦브라우저와 ROS 2를 웹소켓으로 이어 준다¦라이다 값을 모아 지도 파일로 저장한다¦배터리를 충전한다¦사진을 학습한다¦패널이 로봇과 이야기하는 길입니다.
1¦?¦색으로 찾기가 YOLO보다 보통 빠르다.¦1¦수업에서 잰 값은 색 약 14.7 Hz, YOLO 약 4 Hz였습니다.
1¦?¦기본 YOLO(80가지)는 우리 색 큐브를 잘 찾았다.¦0¦배운 종류에 큐브가 없어서 직접 학습했습니다.
1¦말로 시킨 "빨간 큐브를 빨간 상자로"를 동작 목록으로 바꾸는 것은?¦LLM¦라이다¦서보¦지도¦move, pick, place 같은 목록을 만듭니다.
1¦인식 방법을 쓰는 순서로 정한 것은?¦색 → YOLO → VLLM¦VLLM → YOLO → 색¦YOLO → VLLM → 색¦색 → VLLM만¦빠르고 돈이 안 드는 것부터 씁니다.
2¦cmd_vel에서 linear.x가 0.1이고 나머지가 0이면 로봇은?¦앞으로 천천히 간다¦옆으로 간다¦제자리에서 돈다¦뒤로 간다¦x는 앞뒤, y는 옆, angular.z는 회전입니다.
2¦cmd_vel에서 angular.z가 양수면 로봇은?¦왼쪽(시계 반대 방향)으로 돈다¦오른쪽으로 돈다¦앞으로 간다¦멈춘다¦ROS의 방향 약속입니다.
2¦지도 파일이 .pgm과 .yaml 두 개인 까닭은?¦pgm은 그림, yaml은 칸 크기와 원점 같은 설명¦pgm은 백업, yaml은 원본¦로봇마다 하나씩¦pgm은 1층, yaml은 2층 지도를 따로 담은 것¦둘 중 하나만 있으면 쓸 수 없습니다.
2¦지도(점유 격자)에서 검은 칸은 보통 무엇인가요?¦막힌 곳(벽)¦빈 곳¦아직 모르는 곳¦로봇의 자리¦흰색은 빈 곳, 회색은 모르는 곳입니다.
2¦costmap의 inflation(부풀리기)이 하는 일은?¦벽 둘레에 여유를 두어 가까이 가지 않게 한다¦지도를 크게 저장한다¦로봇을 빠르게 한다¦움직이는 사람을 지도에서 지워 준다¦로봇의 몸 크기를 생각해 길을 띄웁니다.
2¦HSV로 색을 찾기 좋은 까닭은?¦색상과 밝기를 나눠 볼 수 있어서¦숫자가 하나뿐이라서¦사진이 작아져서¦라벨이 필요해서¦밝기가 조금 바뀌어도 색상(H)은 덜 바뀝니다.
2¦OpenCV로 읽은 사진의 색 순서는?¦BGR¦RGB¦HSV¦GRB¦다른 도구에 넘길 때 RGB로 바꾸지 않으면 빨강과 파랑이 바뀝니다.
2¦손-눈 보정(hand2cam)이 맞추는 것은?¦카메라가 본 자리와 집게의 자리¦두 로봇의 시계¦배터리와 전압계¦지도와 태그 색¦어긋나면 보이는 곳과 집는 곳이 다릅니다.
2¦AprilTag를 쓰면 알 수 있는 것은?¦태그의 번호와 카메라에서 본 위치·방향¦태그의 무게¦바닥의 온도¦태그가 붙은 상자의 무게와 색¦크기를 알고 있는 무늬라서 거리도 계산됩니다.
2¦?¦로봇을 껐다 켜면 손으로 켠 stop_guard도 저절로 켜진다.¦0¦꺼져 있으니 달리기 전에 켜졌는지 다시 봅니다.
2¦?¦로봇 컨테이너 안에서 바꾼 환경 변수는 다른 터미널에도 저절로 적용된다.¦0¦터미널마다 다시 읽어야 합니다.
2¦>¦블록을 집는 순서대로 고르세요.¦팔로 둘러보기 » 블록 찾기 » 블록 방향으로 그리퍼 돌리기 » 내려가서 닫기 » 들어 올려 사진으로 확인¦12/03~12/04에 성공한 순서입니다.
3¦배터리 토픽이 7450이라고 나왔습니다. 몇 V인가요?¦7.45 V¦74.5 V¦0.745 V¦745 V¦mV 단위라 1000으로 나눕니다.
3¦PID에서 I(적분) 값이 하는 일은?¦조금씩 남는 오차를 없앤다¦목표를 바꾼다¦속도를 0으로 만든다¦센서를 고친다¦너무 크면 오히려 출렁입니다.
3¦PID에서 D(미분) 값이 하는 일은?¦빨리 바뀌는 것을 눌러 흔들림을 줄인다¦남은 오차를 모은다¦목표와의 차이를 그대로 크게 키운다¦방향을 거꾸로 한다¦목표에 다가갈 때 브레이크 같은 역할입니다.
3¦AMCL이 하는 일은?¦만들어 둔 지도에서 라이다로 자기 위치를 어림한다¦새 지도를 만든다¦물건을 분류한다¦라이다로 새 지도를 처음부터 그린다¦입자를 뿌려 라이다와 가장 잘 맞는 자리를 찾습니다.
3¦좌표를 map 기준으로 적는 것과 odom 기준으로 적는 것의 차이는?¦map은 고정된 지도 기준, odom은 바퀴로 잰 기준이라 점점 어긋난다¦map은 로봇 기준, odom은 지도 기준¦map은 로봇을 따라 움직이고, odom은 벽에 고정된 기준이다¦odom이 더 정확하다¦그래서 장소 좌표는 map 기준으로 적습니다.
3¦ros2 topic info에서 구독자가 2로 나왔습니다. 바퀴 명령 토픽이라면 뜻은?¦받는 쪽이 둘이라 명령이 섞였을 수 있다¦보내는 쪽이 둘이다¦바퀴가 두 개다¦보내는 쪽이 둘이라 번갈아 보낸다¦다른 로봇이나 겹쳐 켠 프로그램이 듣고 있을 수 있습니다.
3¦토픽 이름을 ros2 topic list에서 봤는데 echo에 아무것도 안 나옵니다. 먼저 볼 것은?¦보내는 쪽이 있는지와 QoS¦배터리 색¦지도 크기¦파이썬 버전¦ros2 topic info -v로 보내는 쪽 수와 QoS를 봅니다.
3¦역기구학(IK)이 구하는 것은?¦손끝을 원하는 자리에 두는 관절 각도들¦관절 각도에서 손끝의 자리¦바퀴의 속도¦카메라의 밝기¦반대로 각도에서 자리를 구하는 것은 정기구학입니다.
3¦목표 자리가 팔이 닿지 않는 곳이면 역기구학은?¦답이 없다¦가장 큰 각도를 준다¦바퀴를 움직인다¦0을 준다¦그럴 때는 로봇이 먼저 다가갑니다.
3¦?¦colcon build --symlink-install을 쓰면 파이썬 파일을 고칠 때마다 다시 빌드하지 않아도 된다.¦1¦복사본 대신 원본을 가리키기 때문입니다. 새 파일을 더하면 다시 빌드합니다.
3¦?¦라이다는 유리나 검은 물체를 항상 정확히 잰다.¦0¦빛이 지나가거나 흡수돼 못 잴 수 있습니다.
3¦=¦패키지의 노드 하나를 실행하세요.¦run¦여러 개를 한꺼번에 켜는 것은 ros2 launch입니다.¦¦ros2 ____ turtlesim turtlesim_node
3¦=¦메시지 형식에 어떤 칸이 있는지 보세요.¦interface show¦linear와 angular가 나옵니다.¦¦ros2 ____ geometry_msgs/msg/Twist
3¦=¦launch 파일에 값을 넘겨 카메라 창 없이 켜세요.¦:=¦launch의 값은 이름:=값 으로 넘깁니다.¦¦ros2 launch example yolo_detect.launch.py debug____false
3¦=¦BGR 사진을 HSV로 바꾸세요. (OpenCV)¦COLOR_BGR2HSV¦바꾼 뒤 inRange로 색 범위를 고릅니다.¦2¦hsv = cv2.cvtColor(img, cv2.____)
3¦=¦색 범위에 드는 점만 흰색으로 남기세요. (OpenCV)¦inRange¦결과는 0과 255로 된 흑백 사진입니다.¦2¦mask = cv2.____(hsv, lower, upper)
4¦로봇이 목표까지 갔다는데 실제로는 10 cm 옆에 있습니다. 알맞은 순서는?¦위치를 다시 맞추고, 바퀴 미끄러짐과 지도가 맞는지 본다¦좌표를 10 cm 고쳐 적는다¦좌표표의 숫자를 10 cm만큼 고쳐 적고 다시 보낸다¦카메라를 바꾼다¦좌표를 고치면 다음번에 다시 어긋납니다.
4¦블록 앞까지 잘 가는데 늘 왼쪽으로 1 cm 어긋나 집습니다. 가장 의심할 것은?¦카메라와 집게의 보정값¦배터리¦지도의 칸 크기¦라이다¦늘 같은 쪽으로 같은 만큼 어긋나면 보정 문제입니다.
4¦낮에는 되던 색 찾기가 저녁에 안 됩니다. 알맞은 처방은?¦그 조명에서 HSV 범위를 다시 재거나 YOLO를 함께 쓴다¦바퀴와 라이다를 닦고 지도를 처음부터 다시 만든다¦지도를 다시 만든다¦로봇을 두 번 껐다 켠다¦밝기와 색이 조명에 따라 달라집니다.
4¦작업 약 129초 가운데 프로그램을 불러오느라 기다린 시간이 큽니다. 줄이는 방법은?¦모델과 노드를 미리 켜 둔다¦더 빨리 달린다¦사진을 더 찍는다¦지도를 줄인다¦움직이는 시간이 아니라 기다리는 시간을 줄여야 합니다.
4¦=¦/scan 토픽을 my_scan이라는 이름으로 녹화하세요. (-o 사용)¦ros2 bag record -o my_scan /scan ;; ros2 bag record /scan -o my_scan¦ros2 bag play my_scan으로 다시 틉니다.
4¦=¦/controller/cmd_vel에 멈춤(빈 값)을 한 번만 보내세요.¦ros2 topic pub --once /controller/cmd_vel geometry_msgs/msg/Twist "{}" ;; ros2 topic pub -1 /controller/cmd_vel geometry_msgs/msg/Twist "{}"¦멈춤도 바퀴로 가는 명령이라 정지 담당이 있을 때만 씁니다.
4¦=¦지금 지도를 my_map이라는 이름으로 저장하세요. (nav2_map_server의 map_saver_cli, -f)¦ros2 run nav2_map_server map_saver_cli -f my_map¦my_map.pgm과 my_map.yaml이 생깁니다.
4¦=¦/map과 /base_link 사이의 위치 관계를 계속 보세요. (tf2_echo, 앞의 / 없이)¦ros2 run tf2_ros tf2_echo map base_link¦로봇이 지도 어디에 있는지 숫자로 볼 수 있습니다.
4¦=¦/scan을 보내는 쪽과 받는 쪽의 QoS까지 자세히 보세요.¦ros2 topic info /scan -v ;; ros2 topic info -v /scan ;; ros2 topic info /scan --verbose¦Reliability와 Durability가 서로 맞는지 봅니다.
`);

M.tripa = read(String.raw`
1¦TRIPA에서 여행에 쓴 돈을 적고 보는 기능은?¦비용 관리¦리뷰¦지도¦관리자¦AI가 예상 비용을 찾아 주기도 했습니다.
1¦TRIPA의 AI에게 말로 부탁할 수 있던 일은?¦여행 일정 짜기¦로봇 움직이기¦사진 인화¦비행기 조종¦채팅으로 일정을 짜 줬습니다.
1¦TRIPA에서 다녀온 곳의 느낌과 사진을 남기는 기능은?¦리뷰¦비용¦번역¦로그¦사진의 촬영 정보는 지우고 저장했습니다.
1¦로봇 프로젝트에서 새로 생긴, TRIPA에는 없던 연결은?¦서버와 로봇 사이의 WebSocket¦브라우저와 서버 사이의 연결¦서버와 DB 사이의 연결¦GitHub와 PC 사이의 연결¦로봇은 계속 붙어 있어야 해서입니다.
1¦?¦TRIPA의 화면은 휴대폰 크기에도 맞췄다.¦1¦PC와 휴대폰 화면을 모두 맞췄습니다.
1¦?¦TRIPA에서는 폴더마다 주인을 정해 나눴다.¦0¦사람마다 기능 하나를 끝까지 맡았습니다. 폴더 주인은 이번 프로젝트 방식입니다.
1¦웹 서비스에서 회원마다 다른 내용을 보여 주려면 먼저 필요한 것은?¦로그인¦지도¦번역¦사진¦누구인지 알아야 그 사람의 여행을 보여 줍니다.
1¦DB에 원래 비밀번호 대신 저장하는 값을 부르는 말은?¦해시¦쿠키¦토픽¦태그¦되돌릴 수 없는 값으로 바꿔 저장합니다.
2¦지도에 여행지를 표시하려면 장소마다 꼭 필요한 값은?¦위도와 경도¦전화번호¦이름의 길이¦리뷰 수¦주소를 위도·경도로 바꾸는 것을 지오코딩이라 합니다.
2¦여행 하나에 날짜가 여러 개, 날짜 하나에 장소가 여러 개입니다. 표의 관계는?¦여행 1:N 날짜, 날짜 1:N 장소¦모두 1:1¦장소 1:N 여행¦여행 N:1 날짜, 날짜 N:1 장소¦N 쪽 표에 외래키를 둡니다.
2¦여행을 지우면 그 안의 일정도 함께 지워지게 하는 Django 설정은?¦on_delete=models.CASCADE¦null=True¦unique=True¦default=0¦남겨 두려면 SET_NULL이나 PROTECT를 고릅니다.
2¦LLM의 답을 화면에 한 글자씩 흘려 보여 주면(스트리밍) 좋은 점은?¦기다리는 느낌이 줄어든다¦답이 더 정확해진다¦비용이 없어진다¦번역이 된다¦전체 시간은 비슷해도 첫 글자가 빨리 나옵니다.
2¦여행지 검색에 임베딩을 쓰면 좋은 점은?¦'조용한 바다'처럼 말이 달라도 뜻이 비슷한 곳을 찾는다¦철자가 같은 것만 찾는다¦여행지 이름의 철자가 똑같은 것만 빨리 찾는다¦지도가 필요 없어진다¦낱말이 겹치지 않아도 찾을 수 있습니다.
2¦Django와 FastAPI를 한 서버에서 함께 돌릴 때 서로 달라야 하는 것은?¦포트¦서버의 전원¦DB의 종류¦파이썬 문법¦같은 포트를 쓰면 하나가 켜지지 않습니다.
2¦사용자에게 보여 줄 오류 글로 알맞은 것은?¦잠시 뒤 다시 해 주세요. 입력한 내용은 저장했습니다¦Traceback 전체¦DB 비밀번호와 주소¦DatabaseError: line 214 in views.py¦자세한 내용은 서버의 기록에만 남깁니다.
2¦?¦같은 여행지를 여러 번 물으면 저장해 둔 답을 다시 쓰는 것이 비용에 유리하다.¦1¦바뀌는 정보라면 저장 기간을 정해 둡니다.
2¦?¦서버의 시각과 사용자의 시각이 다를 수 있어 시간대를 정해 두어야 한다.¦1¦한국 시간이면 Asia/Seoul로 맞춥니다.
2¦>¦AI가 여행지를 추천하는 RAG 흐름을 순서대로 고르세요.¦사용자가 물음 » 질문을 벡터로 바꿈 » 가까운 여행지 글을 찾음 » 글과 질문을 LLM에 줌 » 근거를 바탕으로 답함¦찾은 글이 없으면 없다고 답하게 합니다.
3¦AI가 만든 일정에 실제로 없는 식당이 들어갔습니다. 막는 방법은?¦DB나 지도 API에 있는 장소인지 확인하고 넣는다¦답을 길게 쓰게 한다¦프롬프트에 "맛집만 추천해"라고 한 줄 더 적는다¦글자 크기를 키운다¦LLM의 답은 후보로 보고, 있는 것만 저장합니다.
3¦채팅 내용이 길어질수록 AI 비용이 커지는 까닭은?¦매번 앞 대화를 모두 다시 보내서¦답이 점점 짧아져서¦DB가 느려져서¦사용자가 늘어서¦요약하거나 최근 것만 보내 줄입니다.
3¦리뷰 사진으로 아주 큰 파일이 올라올 때 서버가 할 일은?¦크기와 형식을 확인하고 넘으면 거절한다¦모두 저장한다¦확장자가 .jpg이면 그대로 모두 저장한다¦이름만 바꾼다¦확장자만 믿지 말고 실제 형식도 봅니다.
3¦회원이 탈퇴했을 때 그 사람의 리뷰를 남기되 이름을 감추려면?¦작성자를 비우거나 '탈퇴한 회원'으로 보여 준다¦리뷰를 다른 회원 것으로 바꾼다¦DB를 새로 만든다¦이름을 그대로 둔다¦on_delete=SET_NULL이 알맞습니다. 지워 달라고 하면 함께 지웁니다.
3¦발표 직전에 라이브러리 판이 달라 서버에서만 오류가 났습니다. 미리 막는 방법은?¦requirements.txt에 판 번호까지 적어 똑같이 설치한다¦발표날 새로 설치한다¦발표날 아침에 서버의 라이브러리를 모두 최신으로 올린다¦서버를 두 대 쓴다¦pip freeze로 적어 둡니다.
3¦여러 사람이 각자 만든 마이그레이션 번호가 겹쳤습니다. 해결 방법은?¦makemigrations --merge로 합치거나 다시 만든다¦migrations 폴더의 파일 이름만 다른 번호로 바꾼다¦파일 이름만 바꾼다¦한 사람 것을 버린다¦먼저 합친 쪽을 받은 뒤 내 것을 만들면 덜 겹칩니다.
3¦?¦하루 한도는 화면에서만 세어도 충분하다.¦0¦화면은 바꿀 수 있어 서버가 회원마다 세어야 합니다.
3¦?¦발표 때는 인터넷이나 외부 AI가 안 될 때를 대비한 화면이나 영상을 준비하는 것이 좋다.¦1¦외부 서비스는 우리가 고칠 수 없습니다.
3¦=¦회원마다 하루에 부른 횟수를 셀 때 오늘 것만 고르세요. (Django)¦today¦created__date로 날짜 부분만 견줍니다.¦2¦Usage.objects.filter(user=user, created__date=date.____())
3¦=¦저장된 해시와 견줘 로그인시키는 Django 함수를 채우세요.¦authenticate¦맞지 않으면 None을 돌려줍니다.¦2¦user = ____(request, username=name, password=pw)
3¦=¦여행 표를 가리키는 칸을 만드세요. (Django 모델)¦ForeignKey¦여행이 지워지면 함께 지워지게 했습니다.¦2¦trip = models.____(Trip, on_delete=models.CASCADE)
3¦=¦외부 API를 5초까지만 기다리게 하세요. (requests)¦timeout¦정하지 않으면 끝없이 기다릴 수 있습니다.¦2¦requests.get(url, ____=5)
4¦로그를 보니 같은 오류가 특정 회원에게만 납니다. 알맞은 다음 순서는?¦그 회원의 자료에서 다른 점을 찾아 내 PC에서 되풀이해 본다¦서버를 새로 산다¦그 회원을 지운다¦그 회원에게 새 계정을 만들어 달라고 부탁한다¦빈칸이나 뜻밖의 값이 있는 경우가 많습니다.
4¦번역 표에 (원문, 언어) 유일 제약을 둔 까닭으로 알맞은 것은?¦동시에 두 번 번역해도 한 줄만 남게¦번역을 못 하게¦번역한 글의 길이를 똑같이 맞추게¦언어를 하나만 쓰게¦두 번째는 막히거나 있는 것을 다시 씁니다.
4¦AI 서버가 멈춰도 여행 화면은 열려야 합니다. Django 쪽에서 할 일은?¦시간 제한을 두고, 실패하면 AI 칸에만 안내를 보여 준다¦AI가 살아날 때까지 기다린다¦전체 화면에 500을 띄운다¦AI가 다시 살아날 때까지 화면을 기다리게 한다¦한 기능의 고장이 다른 기능으로 번지지 않게 합니다.
4¦=¦app.log에서 500이 든 줄의 앞뒤 3줄까지 함께 보세요.¦grep -C 3 500 app.log ;; grep -C3 500 app.log ;; grep -C 3 "500" app.log¦앞만 보려면 -B, 뒤만 보려면 -A입니다.
4¦=¦Django에서 trip 앱의 마이그레이션만 만드세요.¦python manage.py makemigrations trip¦앱 이름을 붙이면 그 앱만 만듭니다.
4¦=¦Django에서 여행 하나를 가져오되 없으면 404를 보이게 하세요. (Trip, 번호는 id)¦get_object_or_404(Trip, id=id) ;; get_object_or_404(Trip, pk=id)¦주인 확인까지 하려면 user=request.user를 더합니다.¦2
4¦=¦서비스 my-app의 최근 기록 50줄을 보세요. (journalctl)¦journalctl -u my-app -n 50 ;; sudo journalctl -u my-app -n 50 ;; journalctl -n 50 -u my-app¦-u는 서비스, -n은 줄 수입니다.
`);


/* ref는 '관련 내용 보기'가 갈 곳. 비우면 그 항목의 기본 자리로 간다 */
const add = (k, txt, ref) => { M[k] = M[k].concat(read(txt).map(q => ref ? {...q, ref} : q)); };
add("tripa", String.raw`
1¦웹 주소에서 https:// 바로 뒤에 오는 example.com을 부르는 말은?¦도메인¦포트¦경로¦쿼리¦DNS가 이 이름을 서버의 주소로 바꿔 줍니다.
1¦여러 나라 말로 화면을 바꿀 수 있게 만드는 일을 줄여서 부르는 말은?¦i18n¦CRUD¦CSRF¦RAG¦internationalization의 첫 글자와 끝 글자 사이에 18글자가 있습니다.
1¦글 쓰기·읽기·고치기·지우기 네 가지를 묶어 부르는 말은?¦CRUD¦HTTP¦JSON¦CORS¦Create, Read, Update, Delete입니다.
1¦?¦관리자 화면은 아무나 들어갈 수 있게 두어도 된다.¦0¦관리자 권한이 있는 사람만 들어오게 막아야 합니다.
1¦?¦여행 일정처럼 회원의 자료는 다른 회원에게 보이지 않게 해야 한다.¦1¦서버가 주인을 확인합니다.
1¦서버를 켜 두고 문제가 생겼을 때 먼저 읽어 볼 것은?¦기록(로그)¦발표 자료¦화면 색¦회원 목록¦언제 어떤 오류가 났는지 남아 있습니다.
1¦사용자가 올린 사진처럼 바뀌는 파일을 Django에서 부르는 말은?¦미디어 파일¦정적 파일¦템플릿¦마이그레이션¦CSS와 JS처럼 우리가 만든 것은 정적 파일입니다.
2¦같은 화면을 언어마다 따로 만들지 않고 글만 바꿔 끼우는 까닭은?¦고칠 곳이 한 군데라 언어마다 달라지지 않아서¦언어마다 서버를 따로 켜 두지 않으려고¦DB가 필요 없어서¦번역 비용이 두 배여서¦화면을 네 벌 만들면 고칠 때 네 번 고쳐야 합니다.
2¦회원 이름, 장소 이름처럼 번역하면 안 되는 글을 다루는 방법은?¦번역하지 않을 칸을 정해 빼 둔다¦모두 번역한다¦영어로 바꿔 저장한다¦화면에서 지운다¦이름이 뜻으로 번역되면 엉뚱한 말이 됩니다.
2¦배포한 서버의 비밀 값(DB 비밀번호 등)은 어디에 두나요?¦서버의 환경 변수나 .env 파일¦저장소의 README¦화면의 JavaScript¦커밋 설명¦저장소에는 이름만 적은 .env.example을 둡니다.
2¦사용자가 저장 버튼을 누른 뒤 답이 늦을 때 화면에서 할 일은?¦버튼을 잠시 막고 저장하는 중이라고 보여 준다¦아무 표시도 하지 않는다¦저장될 때까지 화면을 자꾸 새로 고친다¦로그아웃시킨다¦두 번 누르는 것을 줄여 줍니다. 서버의 중복 막기도 함께 둡니다.
2¦여행지 사진을 작은 크기(썸네일)로 따로 만들어 두는 까닭은?¦목록을 빨리 보여 주고 데이터를 아끼려고¦사진을 숨기려고¦저작권을 없애려고¦원본 사진을 지워 저장 공간을 아끼려고¦큰 원본은 눌러 볼 때만 받습니다.
2¦?¦개발용 서버(runserver)를 그대로 실제 서비스에 써도 된다.¦0¦gunicorn 같은 운영용 프로그램을 쓰고, 앞에 웹 서버를 둡니다.
2¦?¦발표 전에 모든 주소를 자동으로 열어 보면 사람이 놓친 오류를 찾을 수 있다.¦1¦TRIPA에서도 이렇게 남은 오류를 찾았습니다.
3¦두 회원이 같은 일정을 동시에 고쳤습니다. 나중에 저장한 사람이 앞의 수정을 지우지 않게 하려면?¦읽은 뒤 바뀌었는지(수정 시각이나 버전) 확인하고 저장한다¦항상 나중 것을 쓴다¦한 명을 로그아웃시킨다¦나중에 저장한 내용으로 언제나 덮어쓰고 알리지 않는다¦낙관적 잠금이라고 합니다. 바뀌었으면 알려 주고 다시 고르게 합니다.
3¦AI에게 비용을 물을 때 답을 {"item":"숙소","amount":80000} 꼴로 받게 한 까닭은?¦코드가 값을 읽어 더하고 저장할 수 있어서¦문장으로 답하면 토큰이 두 배로 들어서¦토큰이 전혀 안 들어서¦번역이 필요 없어서¦문장으로 받으면 숫자를 골라내기 어렵습니다.
3¦밤에 돌리는 자료 넣기 작업이 중간에 멈췄습니다. 다시 돌려도 괜찮게 만들려면?¦이미 넣은 것은 건너뛰게 한다¦처음부터 모두 지운다¦두 번 넣는다¦사람이 외워 둔다¦get_or_create나 유일 제약으로 몇 번 돌려도 같은 결과가 되게 합니다.
3¦AI 프로그램의 주소를 코드에 직접 적지 않고 환경 변수로 둔 까닭은?¦내 PC와 서버에서 주소가 달라도 코드를 고치지 않으려고¦주소를 숨기면 AI가 더 빨리 답해서¦글자 수를 줄이려고¦AI가 요구해서¦배포할 때마다 코드를 고치면 실수가 생깁니다.
3¦?¦외부 API의 답을 그대로 믿고 저장하면 형식이 바뀌었을 때 오류가 날 수 있다.¦1¦필요한 칸이 있는지 확인하고 저장합니다.
4¦서비스가 켜지자마자 꺼지기를 되풀이합니다. 가장 먼저 할 일은?¦journalctl로 마지막 오류 글을 읽는다¦서버를 새로 산다¦systemctl restart를 열 번 한다¦DB를 지운다¦환경 변수가 빠졌거나 포트가 겹친 경우가 많습니다.
4¦마이그레이션을 적용하기 전에 서버에서 꼭 해 둘 것은?¦DB 백업¦화면 캡처¦커밋 삭제¦로그 지우기¦표를 바꾸는 일은 되돌리기 어렵습니다.
4¦=¦Django에서 배포용 보안 설정을 검사하세요.¦python manage.py check --deploy¦DEBUG, HTTPS 쿠키 같은 설정을 알려 줍니다.
4¦=¦서버의 my-app 서비스를 멈추세요. (관리자 권한)¦sudo systemctl stop my-app¦다시 켤 때는 start입니다.
`);
add("ai", String.raw`
1¦입력과 출력 사이에 있는, 신경망의 가운데 층을 부르는 말은?¦은닉층¦출력층¦정답층¦기본층¦층이 여러 개면 깊다고 해서 딥러닝입니다.
1¦LLM에게 긴 글을 짧게 줄이게 하는 일은?¦요약¦분류¦라벨링¦군집¦꼭 남길 것을 프롬프트에 적어 주면 좋습니다.
1¦모델 파일을 받아 내 PC에서 돌리면 좋은 점은?¦자료를 밖으로 보내지 않아도 된다¦항상 더 똑똑하다¦전기를 안 쓴다¦메모리가 필요 없다¦대신 PC 성능에 맞는 작은 모델을 써야 합니다.
1¦?¦딥러닝은 사람이 규칙을 하나하나 적어 주는 방식이다.¦0¦자료에서 규칙(가중치)을 스스로 찾습니다.
1¦스마트폰 앨범에서 비슷한 사진끼리 저절로 묶이는 것은 무엇에 가깝나요?¦군집¦회귀¦번역¦요약¦정답 없이 비슷한 것끼리 모읍니다.
2¦학습 자료가 적을 때 처음부터 배우게 하는 대신 쓰는 방법은?¦이미 배운 모델에서 이어서 가르친다¦에폭을 0으로 한다¦라벨을 뺀다¦사진을 더 작게 자른다¦전이학습입니다. 우리 YOLO도 yolo11s에서 이어 배웠습니다.
2¦숫자 크기가 크게 다른 입력(나이, 연봉)을 비슷한 범위로 맞추는 일은?¦정규화(스케일링)¦토큰화¦라벨링¦샘플링¦맞추지 않으면 큰 숫자 쪽에 끌려갑니다.
2¦LLM에게 '단계별로 생각해 보라'고 하면 도움이 되는 문제는?¦여러 단계를 거치는 계산이나 추론¦인사말 만들기¦글자 세기만¦정해진 글을 그대로 옮겨 적는 일¦중간 과정을 거치면 실수가 줄어듭니다.
2¦사진 100장을 모두 같은 자리, 같은 조명에서 찍으면 생기는 문제는?¦다른 자리나 조명에서 잘 못 찾는다¦라벨을 달 수 없다¦학습이 시작되지 않는다¦사진이 지워진다¦바닥, 거리, 밝기를 바꿔 가며 찍습니다.
2¦?¦라벨 종류 이름을 중간에 바꾸면 예전에 단 라벨도 함께 맞춰야 한다.¦1¦번호와 이름이 어긋나면 엉뚱하게 배웁니다.
2¦?¦임베딩 벡터의 숫자 하나하나는 사람이 바로 뜻을 알 수 있다.¦0¦숫자 하나의 뜻은 알기 어렵고, 서로의 거리로 씁니다.
3¦손실이 처음부터 NaN으로 나옵니다. 가장 먼저 의심할 것은?¦학습률이 너무 크거나 자료에 빈 값이 있다¦에폭이 너무 적어 아직 배우지 못했다¦모델 이름이 길다¦사진이 너무 많다¦학습률을 줄이고 입력에 NaN이 있는지 봅니다.
3¦학습 손실도 검증 손실도 모두 높은 채로 내려가지 않습니다. 무슨 상태인가요?¦과소적합¦과적합¦정규화¦수렴 완료¦모델이 너무 단순하거나 덜 배웠습니다.
3¦배경만 있는 사진(물건 없음)을 학습에 조금 넣는 까닭은?¦없는 것을 있다고 하는 일을 줄이려고¦학습을 빨리 끝내려고¦라벨을 늘리려고¦색을 배우게 하려고¦YOLO에서는 빈 라벨 파일을 둡니다.
3¦LLM 답을 LLM으로 채점할 때 주의할 점은?¦채점하는 모델도 틀리거나 치우칠 수 있어 사람이 일부를 확인한다¦항상 정확하니 확인하지 않는다¦같은 답이면 무조건 만점이다¦답을 만든 모델과 같은 모델로 채점해야만 공정하다¦기준을 글로 적어 주고 사람 점수와 견줘 봅니다.
3¦?¦온도(temperature)를 0으로 하면 LLM의 답이 언제나 사실이 된다.¦0¦답이 한결같아질 뿐, 틀린 답도 한결같이 나올 수 있습니다.
3¦=¦OpenAI 방식 호출에서 답의 무작위 정도를 낮추세요.¦temperature¦0에 가까울수록 한결같습니다.¦2¦client.chat.completions.create(model=m, messages=msgs, ____=0)
3¦=¦질문과 가까운 조각 3개를 가져오세요. (LangChain 벡터 저장소 db)¦similarity_search¦k는 가져올 개수입니다.¦2¦docs = db.____(question, k=3)
4¦5차와 6차 모델 가운데 어느 쪽이 나은지 공정하게 견주려면?¦둘 다 학습에 쓰지 않은 같은 사진으로 잰다¦각자 학습에 쓴 사진으로 잰다¦새 모델만 재 본다¦사진 한 장으로 정한다¦시험 사진과 점수 기준을 같게 합니다.
4¦로봇 판정 AI가 하루 1,000장을 보는데 사진 크기를 절반으로 줄이려 합니다. 먼저 할 일은?¦줄인 사진으로도 X 표시를 맞히는지 시험 사진으로 잰다¦사진이 작아진 만큼 점수 기준을 절반으로 낮춘다¦사진을 100장만 보낸다¦모델을 지운다¦비용과 정확도를 함께 봅니다.
4¦=¦Ollama 모델 llama3.2에게 터미널에서 '안녕'이라고 한 번만 물으세요.¦ollama run llama3.2 "안녕" ;; ollama run llama3.2 '안녕' ;; ollama run llama3.2 안녕¦대화 창으로 들어가지 않고 답만 받습니다.
4¦=¦LLM이 준 글자 text를 JSON으로 읽어 data에 담으세요. (json을 불러옴)¦data = json.loads(text)¦형식이 틀리면 오류가 나니 try로 감쌉니다.¦2
`);
add("git", String.raw`
1¦git을 쓰는 가장 큰 까닭은?¦언제 무엇을 바꿨는지 남기고 되돌릴 수 있어서¦코드의 오류를 저절로 찾아 고쳐 줘서¦코드가 저절로 고쳐져서¦인터넷이 빨라져서¦여럿이 함께 고칠 때도 서로 덮어쓰지 않습니다.
1¦리눅스에서 화면을 깨끗이 지우는 명령은?¦clear¦rm¦exit¦stop¦파일은 지워지지 않습니다.
1¦리눅스에서 내가 누구로 로그인했는지 보는 명령은?¦whoami¦pwd¦uname¦who -a만¦root이면 관리자입니다.
1¦?¦merge가 끝난 가지는 지워도 합쳐진 내용은 main에 남는다.¦1¦가지는 커밋을 가리키는 이름표일 뿐입니다.
1¦텍스트로 문서를 꾸미는 README의 형식은?¦마크다운(Markdown)¦워드¦PDF¦CSV¦#은 제목, -는 목록입니다.
2¦PR 설명에 꼭 있으면 좋은 것은?¦무엇을 왜 바꿨고 어떻게 확인했는지¦바뀐 파일의 내용을 처음부터 끝까지¦바뀐 줄 전부¦비밀번호¦보는 사람이 빨리 이해하고 확인할 수 있습니다.
2¦git add . 의 점(.)이 뜻하는 것은?¦지금 폴더와 그 아래¦모든 가지¦마지막 커밋¦숨은 파일만¦엉뚱한 파일이 섞이지 않았는지 git status로 봅니다.
2¦컴퓨터의 IP와 네트워크를 보는 우분투 명령은?¦ip addr¦ls net¦cd ip¦net show¦윈도우에서는 ipconfig입니다.
2¦다른 컴퓨터까지 신호가 닿는지 보는 명령은?¦ping¦echo¦cat¦touch¦답이 없어도 막아 둔 것일 수 있습니다.
2¦?¦git log에서 커밋 번호(해시)의 앞 7글자만 써도 보통 찾을 수 있다.¦1¦겹치지 않을 만큼이면 됩니다.
2¦?¦tail -f 로 보는 중에 Ctrl + C를 누르면 로그 파일이 지워진다.¦0¦보는 것만 끝납니다.
3¦커밋에 여러 가지 일이 섞였을 때 나눠 담는 방법은?¦git add -p로 부분마다 골라 담는다¦git push를 두 번 한다¦파일을 지운다¦가지를 지운다¦바뀐 덩어리마다 담을지 묻습니다.
3¦shallow clone(--depth 1)의 특징은?¦최근 커밋만 받아 빠르지만 옛 기록이 없다¦모든 기록을 받지만 파일은 나중에 받는다¦push할 수 없다¦가지가 두 배가 된다¦자동 점검에서 시간을 아낄 때 씁니다.
3¦sudo apt update와 upgrade의 차이는?¦update는 목록 새로 받기, upgrade는 실제로 새 판 설치¦update는 설치, upgrade는 삭제¦update는 새 판 설치, upgrade는 목록 새로 받기¦upgrade는 목록만 본다¦update 없이 설치하면 옛 목록을 봅니다.
3¦|| 의 뜻은?¦앞 명령이 실패했을 때만 뒤를 실행¦둘을 함께 실행¦앞이 성공했을 때만 뒤를 실행¦출력을 파일에 저장¦make || echo 실패 처럼 씁니다.
3¦?¦GitHub의 .env.example 파일에는 진짜 키 대신 이름만 적는다.¦1¦무엇을 채워야 하는지만 알려 줍니다.
3¦=¦바뀐 것을 줄 단위 말고 파일별 요약으로 보세요.¦--stat¦파일마다 더하고 뺀 줄 수가 나옵니다.¦¦git diff ____
3¦=¦오류 글까지 out.txt에 함께 저장하세요.¦2>&1¦> 뒤에 적어야 합니다.¦¦python main.py > out.txt ____
4¦=¦README.md를 고친 커밋들만 한 줄씩 보세요.¦git log --oneline README.md ;; git log --oneline -- README.md¦파일 이름을 붙이면 그 파일의 기록만 나옵니다.
4¦=¦새로 만든(아직 add 안 한) 파일까지 함께 stash 하세요.¦git stash -u ;; git stash --include-untracked ;; git stash push -u¦그냥 stash는 새 파일을 치우지 않습니다.
4¦=¦지금 폴더에서 가장 최근에 고친 파일부터 자세히 보세요. (ls, -lt)¦ls -lt¦-t가 시각 순서입니다.
4¦=¦a.txt와 b.txt의 다른 점을 보세요. (리눅스)¦diff a.txt b.txt¦git이 아니어도 두 파일을 견줄 수 있습니다.
4¦=¦app.log에서 같은 줄이 몇 번씩 나오는지 세세요. (sort와 uniq -c)¦sort app.log | uniq -c¦uniq는 이웃한 같은 줄만 합치므로 먼저 정렬합니다.
`);
add("old", String.raw`
1¦로봇이 지금 지도의 어디에 있는지 사람이 알려 주는 RViz의 단추는?¦2D Pose Estimate¦2D Goal Pose¦Publish Point¦Measure¦Goal은 갈 곳을 찍는 단추입니다.
1¦로봇의 두뇌 역할을 하는 작은 컴퓨터에서 돌아가는 운영체제는?¦리눅스(우분투)¦윈도우¦안드로이드만¦iOS¦ROS 2는 우분투에서 가장 많이 씁니다.
1¦집은 블록을 옮긴 뒤 상자에 넣는 동작의 이름은?¦place¦pick¦scan¦snap¦pick은 집기, place는 놓기입니다.
1¦?¦로봇이 켜지는 동안 팔이 처음 자세로 움직일 수 있으니 손을 치운다.¦1¦부팅 자세로 갈 때 생각보다 넓게 움직입니다.
1¦로봇과 PC가 같은 와이파이에 있어야 하는 까닭은?¦패널과 로봇이 그 망으로 주고받아서¦로봇이 인터넷 검색을 해서¦배터리가 충전돼서¦지도를 내려받아서¦다른 망이면 서로 찾지 못합니다.
2¦Nav2에서 전체 길을 짜는 것과 가까운 움직임을 정하는 것을 차례로 부르는 말은?¦플래너, 컨트롤러¦컨트롤러, 플래너¦퍼블리셔, 구독자¦서버, 클라이언트¦플래너가 큰 길을, 컨트롤러가 순간순간의 속도를 정합니다.
2¦Nav2가 목표에 못 갈 때 하는 복구 동작이 아닌 것은?¦지도를 새로 그린다¦제자리에서 돈다¦조금 뒤로 간다¦잠시 기다린다¦그래도 안 되면 실패로 알립니다.
2¦사진에서 네모(바운딩 박스)의 가운데 x를 구하는 식은? (왼쪽 x1, 오른쪽 x2)¦(x1 + x2) / 2¦x2 - x1¦x1 * x2¦x1 + x2¦x2 - x1은 너비입니다.
2¦?¦라이다 점이 지도의 벽과 겹쳐 보이면 위치가 잘 맞은 것이다.¦1¦어긋나 보이면 위치를 다시 잡습니다.
2¦?¦그리퍼를 끝까지 닫으라는 명령이 끝났다면 물건을 잡은 것이다.¦0¦빈손이어도 명령은 끝납니다. 사진으로 확인합니다.
3¦시뮬레이션에서는 되는데 실제 로봇에서 어긋나는 가장 흔한 까닭은?¦미끄러짐, 조명, 부품 오차가 시뮬레이션에 없어서¦시뮬레이션이 더 느려서¦실제 로봇은 코드를 못 읽어서¦시뮬레이션에서는 코드가 실행되지 않아서¦그래서 속도를 낮추고 센서로 다시 확인하며 옮깁니다.
3¦제어 주기가 20 Hz인데 계산이 100 ms 걸립니다. 생기는 일은?¦제때 명령을 못 내 움직임이 끊긴다¦두 배 정확해진다¦아무 일도 없다¦남는 시간만큼 로봇이 더 부드럽게 움직인다¦20 Hz면 한 번에 50 ms 안에 끝나야 합니다.
3¦?¦같은 노드를 두 번 켜면 같은 이름으로 명령이 두 번 나갈 수 있다.¦1¦켜기 전에 ros2 node list로 이미 켜졌는지 봅니다.
3¦=¦노드에 정해진 설정값 하나를 읽으세요.¦get¦바꿀 때는 set입니다.¦¦ros2 param ____ /yolo_node conf
3¦=¦1초에 한 번씩 부를 함수를 정하세요. (rclpy 노드 안)¦create_timer¦첫 값이 간격(초)입니다.¦2¦self.____(1.0, self.on_timer)
3¦=¦토픽을 듣는 줄을 채우세요. (rclpy)¦create_subscription¦메시지가 올 때마다 on_scan이 불립니다.¦2¦self.____(LaserScan, '/scan', self.on_scan, 10)
4¦로봇이 같은 자리에서 앞뒤로 계속 왔다 갔다 합니다. 알맞은 점검은?¦목표 허용 오차가 너무 작거나 P 값이 큰지 본다¦지도를 지우고 목표 자리를 새로 정한다¦카메라를 끈다¦배터리를 뺀다¦도착했다고 보는 범위보다 세밀하게 멈출 수 없으면 계속 고치려 듭니다.
4¦=¦record한 my_scan 폴더를 다시 재생하세요.¦ros2 bag play my_scan¦실제 로봇 없이 같은 자료로 시험할 수 있습니다.
4¦=¦example 패키지가 어느 폴더에 설치됐는지 보세요.¦ros2 pkg prefix example¦실행되는 것이 어느 쪽인지 확인할 때 씁니다.
4¦=¦지금 ROS 2 환경에 문제가 없는지 점검하세요. (doctor)¦ros2 doctor ;; ros2 wtf¦네트워크와 패키지 상태를 봅니다.
`);
add("robot", String.raw`
1¦팀 진행도에서 merged의 뜻은?¦팀장이나 부팀장이 main에서 확인함¦본인이 끝냈다고 체크함¦하는 중¦아직 안 함¦본인 체크는 done입니다.
1¦관제 시스템의 기록을 저장하는 DB는?¦PostgreSQL¦MariaDB¦SQLite¦엑셀¦TRIPA에서는 MariaDB였습니다.
1¦로봇이 움직이기 전에 주변에서 확인할 것은?¦사람과 물건이 없는지¦화면 색¦커밋 개수¦발표 순서¦팔이 닿는 범위는 생각보다 넓습니다.
1¦?¦공용 통로는 바닥에 테이프를 붙여 표시한다.¦0¦바닥 표시 없이 지도 위에 구역으로 그립니다.
2¦운영자, 엔지니어, 관리자처럼 역할을 나눈 까닭은?¦할 수 있는 일을 다르게 정하려고¦화면 색을 바꾸려고¦이름을 숨기려고¦로봇을 나눠 주려고¦판정 기준을 바꾸는 일은 아무나 하지 않게 합니다.
2¦레시피에 버전을 매기는 까닭은?¦값을 바꾸기 전과 후의 성공률을 견주려고¦파일 크기를 줄이려고¦로봇 이름을 정하려고¦레시피를 만든 순서대로 화면에 보여 주려고¦작업마다 어떤 버전으로 했는지 함께 기록합니다.
2¦지도에 그린 통로 구역 둘레에 여유를 두는 까닭은?¦로봇의 몸과 위치 오차만큼 미리 멈추려고¦지도를 예쁘게 하려고¦통로를 지나는 시간을 똑같이 맞추려고¦DB를 줄이려고¦지금은 임시로 10 cm입니다.
2¦울타리 자리를 옮겼습니다. 가장 먼저 다시 해야 하는 것은?¦기준 지도 만들기¦색 상자 칠하기¦커밋 지우기¦배터리 바꾸기¦통로 자리만 바꾸면 좌표만 고치면 됩니다.
2¦?¦사람이 치운 장애물도 치웠다고 기록해야 그 통로를 지나는 작업이 나간다.¦1¦기록이 없으면 관제는 아직 막혔다고 봅니다.
3¦아래에서 관제가 받아들이지 않을 것은?##① {"type":"hello","robot_id":"robot1","token":"(맞는 토큰)"}\n② {"type":"hello","robot_id":"robot1"}\n③ {"type":"state","robot_id":"robot1","state":"idle"} (hello 뒤)¦②¦①¦③¦모두 받는다¦토큰이 없으면 끊고 기록만 남깁니다.
3¦작업 취소(cmd.cancel)와 정지(cmd.stop)의 다른 점은?¦취소는 작업을 버리고, 정지는 이어서 할 수 있다¦취소는 이어서 할 수 있고, 정지는 버린다¦둘은 같다¦취소는 두 로봇에만 보낸다¦정지 뒤에는 resume으로 이어 갑니다.
3¦로봇이 관제에서 3초 동안 아무 소식이 없습니다. 관제 화면은? (임시 값)¦연결 끊김으로 보여 준다¦쉬는 중으로 보여 준다¦작업을 하나 더 준다¦아무것도 바꾸지 않는다¦로봇 쪽 기준은 1초, 관제 쪽 표시는 3초입니다.
3¦?¦작업이 failed로 끝났는데 이유가 비어 있으면 DB가 막는다.¦1¦실패한 작업에는 사유가 있어야 한다는 제약이 있습니다.
4¦통로 앞에서 열쇠를 기다리는 로봇이 오래 움직이지 않습니다. 관제에서 가장 먼저 볼 것은?¦지금 열쇠를 가진 로봇과 그 연결 상태¦기다리는 로봇의 색¦기다리는 로봇의 마지막 사진¦지도의 배경색¦가진 쪽이 끊겼으면 열쇠가 잠겨 있습니다. 사람이 통로가 빈 것을 보고 풀어야 합니다.
4¦정지 프로그램을 '연습 모드(--dry)'로 켜 둔 채 바닥에서 달리면 안 되는 까닭은?¦글만 나오고 실제로는 세우지 않아서¦배터리를 더 써서¦지도가 지워져서¦연습 모드는 바닥에서 켜지지 않아서¦연습 모드는 판단이 맞는지 볼 때만 씁니다.
4¦새 로봇 코드를 실물에서 처음 돌리는 순서로 가장 안전한 것은?¦시뮬레이터 → 바퀴 띄우고 → 바닥에서 천천히¦바닥에서 빠르게 → 시뮬레이터¦바퀴 띄우고 → 바닥에서 빠르게¦바로 바닥에서¦단계마다 정지가 되는지 먼저 확인합니다.
`);

/* ---------- 12/29에 더한 문제: 12/22~12/29에 정하고 알게 된 것 ----------
   근거: 약속(12/23·12/28·12/29), 인터락 7~10장, 로봇-기준점, motor_board·robot_grip·rosbridge_ping·wheel_watch 설명, server/README.
   확정하지 못한 원인은 정답으로 내지 않는다. */
add("robot", String.raw`
1¦12/28에 두 로봇의 통신 프로그램을 무엇으로 바꿨나요?¦CycloneDDS¦Fast-DDS 새 판¦블루투스¦MQTT¦PC에서 되풀이해 보니 Fast-DDS는 새 판에서도 바퀴 프로그램이 멈췄고, CycloneDDS에서는 204번 흔들어도 멈추지 않았습니다.
1¦로봇 시험에서 "바퀴를 띄운다"는 말의 뜻은?¦바퀴가 바닥에 안 닿게 받친다¦바퀴를 빼서 따로 둔다¦바퀴를 가장 빠르게 돌린다¦시뮬레이터에서만 돌린다¦정지가 안 들어도 로봇이 달려 나가지 않아 먼저 이렇게 시험합니다.
1¦1호기의 새 배터리 조건(12/29)으로 맞는 것은?¦새 집기는 7.3 V부터, 놓기는 7.0 V까지¦새 집기와 놓기 모두 7.6 V부터¦새 집기는 7.0 V부터, 놓기는 7.3 V까지¦새 집기와 놓기 모두 전압을 안 봄¦2호기는 7.6 V 그대로입니다. 7.6 V 아래에서 실제로 해 보는 시험은 아직입니다.
1¦?¦로봇을 켜면 게임패드 프로그램이 저절로 켜지게 두는 것이 지금 우리 팀의 방식이다.¦0¦패널과 관제로 조종하므로 자동 시작을 끕니다. 1호기는 12/29에 껐다 켜서 확인했습니다.
1¦?¦패널에서 건 비상정지는 관제 화면에서 멀리서도 풀 수 있다.¦0¦로봇에 가서 본 사람이 정비 화면(패널)에서만 풉니다.
2¦로봇에 배터리 값은 계속 오는데 서보는 대답이 없습니다. 이때 위험한 까닭은?¦정지가 바퀴에 안 닿을 수 있어서¦배터리가 곧 터진다는 신호라서¦카메라가 켜진 채로 뜨거워져서¦만들던 지도가 저절로 지워져서¦모터 보드 프로그램이 서보의 답을 기다리다 막히면 이런 모습이 됩니다(PR 177).
2¦고친 모터 보드 프로그램은 서보 하나의 답을 얼마나 기다리나요? (임시 값)¦0.1초¦끝없이¦5초¦1분¦답이 없으면 그 칸만 비우고 넘어가, 뒤에 선 '바퀴 0'이 나갑니다.
2¦두 로봇의 집게 값은 코드에 어떻게 들어가나요?¦값만 로봇마다 다른 파일에서 읽는다¦코드도 값도 1호기 것을 같이 쓴다¦로봇마다 코드를 따로 새로 쓴다¦관제가 집을 때마다 정해 보낸다¦값을 재지 않은 로봇에서는 집기가 시작되지 않게 막아 둡니다(PR 188).
2¦로봇이 통로에 들어가려고 관제에 먼저 보내는 메시지는?¦zone.request¦zone.release¦cmd.zone¦cmd.solo¦관제가 cmd.zone(grant true)으로 답해야 들어갑니다. 기다리는 동안에는 2초마다(임시) 다시 요청합니다.
2¦작업의 단계 번호는 몇부터 세나요?¦0¦1¦10¦로봇 번호¦from_step과 step이 모두 0부터입니다. 그래서 둘째 단계의 번호는 1입니다.
2¦애매한 사진을 5초 안에 올리지 못한 로봇은 어떻게 하나요?¦사진 없이 알리고 현장에서 보게 한다¦올라갈 때까지 끝없이 다시 보낸다¦정상으로 정하고 원래 상자에 넣는다¦작업을 버리고 처음 자리로 돌아간다¦photo_id를 null로 보냅니다. 사진 없이도 물음은 보내야 사람이 답할 수 있습니다.
2¦'한 대만 운전'은 언제 켜나요?¦바닥에 다른 로봇이 없는 것을 사람이 본 뒤¦배터리가 7.0 V 아래로 내려간 뒤¦두 로봇을 함께 움직이기 바로 전¦비상정지가 걸려 풀리지 않을 때¦상대 로봇의 위치를 몰라도 가게 해 주는 기능이라, 다른 로봇이 붙으면 저절로 꺼집니다.
2¦화면의 "가상 로봇에 돌발상황 만들기"를 실제 로봇에 보내면?¦서버가 거절한다¦그대로 실행된다¦로봇이 스스로 꺼진다¦두 로봇이 모두 멈춘다¦거절 낱말은 not_sim입니다. 실제 로봇의 프로그램에는 이 명령을 넣지도 않아 두 번 막습니다.
2¦키보드로 몰던 가상 로봇에 조종 신호가 0.5초 동안 안 오면?¦스스로 선다¦마지막 속도로 계속 간다¦더 빨리 간다¦처음 자리로 돌아간다¦키를 뗀 것을 못 받아도 계속 가지 않게 하려는 것입니다.
2¦"막힌 채 헛도는 바퀴"를 라이다로 알아채는 기능은 지금 어디에 있나요?¦가상 재활용센터에만¦1호기의 바퀴 프로그램에만¦두 로봇 모두에¦관제 서버에만¦실제 로봇에는 넣지 않았습니다. 시뮬레이션 결과를 로봇의 결과처럼 말하지 않습니다.
2¦관제의 알림에서 "확인"을 누르면 무슨 뜻인가요?¦사람이 그 알림을 봤다¦걸려 있던 정지가 풀린다¦실패한 작업을 다시 시작한다¦알림의 원인이 고쳐졌다¦확인을 눌러도 비상정지는 그대로 걸려 있습니다.
2¦패널에 '연결됨'이라고 나오는데 화면이 몇 초 전 모습일 수 있는 까닭은?¦와이파이가 느려 로봇이 보낸 글이 줄을 서서¦연결되면 화면을 일부러 늦게 보여 줘서¦배터리가 낮아 카메라가 천천히 찍어서¦지도가 커서 로봇의 시계가 늦어져서¦연결이 살아 있는 것과 지금 모습인 것은 다릅니다. 그래서 얼마나 늦었는지도 재야 합니다.
2¦?¦모터 보드 자체가 멈춘 때에도 고친 프로그램이 있으면 바퀴가 선다.¦0¦고친 것은 서보 답을 기다리다 막히는 것뿐입니다. 보드가 멈추면 전원 스위치를 끕니다.
2¦?¦비상정지를 누가 걸었는지 알려 주는 칸(estop_by)이 달라지면 푸는 방법도 달라진다.¦0¦보여 주기만 하는 값입니다. 누가 걸었든 푸는 방법은 같습니다.
2¦>¦로봇의 프로그램 하나를 새것으로 바꾸는 순서대로 고르세요.¦지금 값을 재 둔다 » 사본을 만든다 » 하나만 바꾼다 » 띄운 바퀴로 정지를 확인하고 같은 값을 다시 잰다 » 나아졌으면 남기고 아니면 되돌린다¦한 번에 여러 개를 바꾸면 무엇 때문에 달라졌는지 알 수 없습니다.
3¦새 집기와 놓기의 배터리 기준을 따로 둔 까닭은?¦집은 뒤 전압이 떨어지면 든 채 멈춰서¦놓을 때 전기를 훨씬 더 많이 써서¦관제 화면에 칸이 두 개 있어서¦배터리가 두 개라 따로 재야 해서¦시뮬레이터에서 찾은 문제입니다. 시작은 엄하게, 하던 일의 끝내기는 조금 너그럽게 둡니다.
3¦1호기의 집게 값을 2호기에 그대로 쓰면 어떻게 되나요? (1호기는 520까지 닫고, 2호기 블록은 508쯤, 빈손은 652)¦잘 물고도 빈손이라고 볼 수 있다¦2호기의 집게가 더 튼튼해진다¦2호기가 블록의 색을 거꾸로 본다¦2호기의 바퀴가 1호기를 따라 돈다¦1호기는 495가 넘으면 빈손으로 봅니다. 2호기는 508에서 블록을 물기 때문에 틀린 답이 나옵니다.
3¦로봇에서 apt upgrade로 모두 새 판으로 올리면 안 되는 까닭은?¦설치 목록이 다른 우분투 판의 것이라서¦새 판은 언제나 옛 판보다 느려서¦로봇에 인터넷을 연결할 수 없어서¦올리면 배터리 기준이 바뀌어서¦로봇은 22.04인데 목록은 24.04를 가리킵니다. 하나만 깔아도 딸린 부품이 바뀌어 ROS가 깨질 수 있습니다(PR 186).
3¦사진을 WebSocket에 싣지 않고 HTTP로 따로 올리는 까닭은?¦큰 사진 때문에 heartbeat가 늦어지면 로봇이 멈춰서¦WebSocket으로는 글자만 보낼 수 있어서¦HTTP로 보내면 사진이 더 선명해져서¦관제 화면이 사진을 볼 필요가 없어서¦WebSocket에는 사진 번호만 보냅니다. 끊김 기준이 1초라서 늦어지면 바로 멈춥니다.
3¦상태 메시지에 carrying 칸이 아예 없습니다. 관제는 어떻게 보나요?¦모르니 새 작업을 주지 않는다¦빈손이다. 바로 새 작업을 준다¦빨간 큐브를 들고 있다고 본다¦로봇의 연결이 끊겼다고 본다¦빈손이 확실할 때만 null로 보냅니다. 모르는데 빈손으로 치면 든 채 또 집을 수 있습니다.
3¦로봇 프로그램이 다시 켜지며 비상정지를 잊었습니다. 관제에서 정지 풀기를 누르면? (서버 0.14.0부터)¦서버가 기억하고 있어 거절한다(estop)¦바로 풀리고 로봇이 움직인다¦서버도 잊어서 작업이 다시 시작된다¦두 로봇의 정지가 함께 풀린다¦로봇에 가서 본 사람이 정비 화면에서 풀어야 지워집니다. 실제 로봇으로는 아직 확인하지 않았습니다.
3¦지도 배치를 바꾸려는데 서버가 robot_busy로 거절했습니다. 까닭은?¦로봇이 맡은 작업이 남아 있어서¦로봇의 배터리가 기준보다 낮아서¦지도의 이름이 너무 길어서¦다른 사람이 화면을 보고 있어서¦가는 도중에 좌표가 바뀌면 엉뚱한 자리로 갈 수 있습니다. 멈춰 있는 작업도 남은 것으로 셉니다.
3¦다른 로봇의 위치(pose)가 1초 넘게 안 옵니다. 스스로 움직이던 로봇은? (임시 값)¦위치를 모르니 waiting으로 기다린다¦상대가 없다고 보고 빨리 지나간다¦비상정지를 두 로봇에 건다¦마지막 위치를 계속 믿고 간다¦위치가 다시 오면 이어 갑니다. 사람이 패널로 모는 것은 막지 않습니다.
3¦와이파이 주소가 사라졌을 때 로봇 안 프로그램끼리도 끊긴 일이 있었습니다. 어떻게 막았나요?¦로봇 안의 통신은 로봇 안 길로만 다니게 했다¦와이파이 비밀번호를 짧게 바꿨다¦로봇 안의 프로그램을 하나로 합쳤다¦끊기면 로봇이 저절로 꺼지게 했다¦정지 명령도 로봇 안의 통신으로 바퀴에 갑니다. 바깥 와이파이와 상관없이 닿아야 합니다(PR 172).
3¦큰 물건을 밀고 가는 로봇이 라이다로 위치를 크게 틀리는 까닭은? (시뮬레이션)¦물건이 따라와 안 가는 줄 알아서¦라이다가 물건의 색을 읽지 못해서¦물건이 무거워 지도가 늘어나서¦바퀴가 빨라져 라이다가 꺼져서¦그래서 함께 움직이는 점은 위치를 맞출 때 빼고, 카메라로 바닥이 실제로 지나가는지도 봅니다.
3¦팔을 내리면 로봇이 "앞에 장애물이 있다"며 바퀴를 멈췄습니다. 1호기에서 확인한 까닭은?¦내린 집게가 라이다에 보여서¦팔이 내려가면 라이다가 꺼져서¦블록이 라이다보다 높아서¦지도에 새 벽이 저절로 생겨서¦내렸을 때만 바로 앞에 점이 20~31개 생기고, 올리면 0개였습니다. 자기 몸을 장애물로 본 것입니다.
3¦"통로를 기다리는 중(E4)"은 왜 알림 목록에 올리지 않나요?¦경고나 위험이 아닌 안내라서¦관제가 그 사실을 알 수 없어서¦로봇이 그때마다 꺼져서¦DB에 글자를 넣을 수 없어서¦경고(warn)와 위험(bad)만 알림으로 남깁니다. 통로를 기다린 것은 이력에서 볼 수 있습니다.
3¦사람이 버린 작업(cancelled)을 성공률에서 빼는 까닭은?¦로봇이 잘했는지 못했는지와 상관없는 일이라서¦버린 작업은 DB에 남지 않아서¦버린 작업은 모두 성공한 것이라서¦로봇이 버린 횟수를 숨겨야 해서¦성공률에서만 빼고, 몇 번 버렸는지는 따로 보여 줍니다.
3¦?¦시뮬레이터에서 정지 시험을 통과했으면 실제 로봇에서는 바로 바닥에서 달려도 된다.¦0¦마찰, 지연, 모터 힘은 대부분 짐작한 값입니다. 바퀴를 띄운 시험부터 다시 합니다.
3¦?¦rosbridge 지킴이가 rosbridge만 다시 켜면 만들던 지도는 그대로 남는다.¦1¦지도를 만드는 프로그램은 건드리지 않습니다. 로봇의 기본 프로그램을 통째로 다시 켜면 지도가 사라집니다.
3¦=¦통로 열쇠를 달라고 하는 메시지의 종류를 채우세요.¦zone.request¦통로를 나온 뒤에는 zone.release를 보냅니다.¦¦{"type": "____", "robot_id": "robot1", "zone": "zone_common", "task_id": "T-0001"}
3¦=¦관제 서버가 알아서 로봇을 고르게 하려면 무엇이라고 적나요?¦auto¦이때는 mode에 real이나 sim을 꼭 함께 적습니다. 줄 로봇이 없으면 로봇마다 까닭을 알려 줍니다.¦¦{"type": "cmd.task", "robot_id": "____", "mode": "real", "task_type": "sort", "item": "red cube"}
3¦=¦빈손인 것이 확실할 때 carrying에 적는 값을 채우세요.¦null¦모르면 null로 적지 않고 칸을 뺍니다.¦¦{"type": "state", "robot_id": "robot1", "state": "idle", "carrying": ____}
4¦바퀴가 돌고 있는데 비상정지를 눌러도 서지 않습니다. 가장 먼저 할 일은?¦전원 스위치를 끈다¦로봇의 기록을 저장한다¦비상정지를 풀고 다시 누른다¦원인을 적어 팀 채널에 올린다¦기록과 원인 찾기는 로봇이 선 다음입니다. 그래서 정지 담당이 전원 옆에 서 있습니다.
4¦바퀴는 서 있는데 명령을 보내도 안 돕니다. 모터 보드 프로그램은 물음에 답을 잘 합니다. 다음에 볼 곳은?¦보드와 전원, 선¦서보 답을 기다리다 막힌 프로그램¦관제 화면의 색¦YOLO 모델의 판¦답을 못 하면 프로그램이 막힌 것이고, 답을 하면 프로그램은 멀쩡하니 그 아래쪽을 봅니다.
4¦띄운 바퀴로 와이파이 끊기 5번을 모두 통과했습니다. 아직 말할 수 없는 것은?¦바닥에서 달릴 때도 안전하게 선다¦띄운 바퀴로 5번 중 5번 섰다¦이번 조건에서는 실패를 보지 못했다¦시험한 만큼 길게 끊겨도 섰다¦바닥에서는 밀리는 거리가 있습니다. 시험한 조건까지만 말합니다.
4¦rosbridge가 10초마다 "아직 있어?"를 물어 답이 없는 화면을 끊게 했습니다. 얻는 것과 조심할 것은?¦메모리가 덜 쌓이지만, 산 화면도 끊길 수 있다¦화면이 빨라지지만, 로봇의 바퀴가 느려질 수 있다¦비상정지가 필요 없어지지만, 지도가 지워질 수 있다¦메모리가 늘지만, 어떤 화면도 끊기지 않게 된다¦컴퓨터 시험에서 사라진 화면 4개일 때 메모리가 1,411 MB에서 201 MB로 줄었습니다. 1호기에서는 느린 와이파이에서 자꾸 끊겨 아직 시험 중입니다.
4¦바꾸기 전에는 1분도 안 되게, 바꾼 뒤에는 30분 시험해 멈춤이 0번이었습니다. 이 결과를 어떻게 말해야 하나요?¦효과가 있어 보이지만 같은 시간끼리 견준 것은 아니다¦30배 좋아졌다¦완전히 고쳐졌으니 감시 프로그램을 꺼도 된다¦시험 시간이 다르니 아무 뜻도 없다¦그래서 "고쳐졌다"고 하지 않고, 감시를 켜 둔 채 며칠 더 써 봅니다.
4¦두 로봇의 관제 연결이 거의 같은 때에 함께 끊깁니다. 먼저 의심할 곳은?¦같이 쓰는 와이파이나 인터넷¦1호기 집게의 풀린 나사¦2호기의 낮은 배터리¦두 로봇의 카메라 각도¦따로 고장 났다면 때가 겹치기 어렵습니다. 의심할 곳을 좁힌 것이지 원인을 확정한 것은 아닙니다.
4¦PC 화면에서 로봇이 안 보입니다. 전원을 끄기 전에 먼저 볼 것은?¦관제 화면에는 그 로봇이 붙어 있는지¦로봇의 바퀴가 깨끗한지¦저장소에 새 커밋이 있는지¦지도 파일의 크기가 바뀌었는지¦12/28에 PC에서 안 보이던 1호기가 관제에는 붙어 있었습니다. 막힌 것이 PC와 로봇 사이뿐일 수 있습니다.
4¦두 로봇의 거리가 1초에 최대 0.3 m 가까워지고, 지킬 거리는 0.4 m입니다. 위치가 1초 늦을 수 있다면 몇 m부터 멈춰야 하나요?¦0.7 m¦0.4 m¦0.3 m¦0.1 m¦0.4 + 0.3 × 1 = 0.7입니다. 멈출 때 밀리는 거리와 위치 오차는 로봇에서 재서 더해야 합니다.
4¦>¦통로 안의 로봇이 관제와 끊겼을 때의 순서대로 고르세요.¦로봇이 1초 안에 스스로 선다 » 관제가 열쇠를 잠가 둔다 » 사람이 통로가 비고 로봇이 선 것을 눈으로 본다 » 화면에서 "비었음"을 누른다 » 기다리던 로봇이 열쇠를 받는다¦끊긴 로봇이 통로 안에 있을 수 있어서 열쇠를 저절로 넘기지 않습니다.
4¦=¦애매한 판정에 사람이 불량이라고 답했습니다. 빈칸을 채우세요.¦defect¦정상이면 normal입니다. 불량이면 로봇이 남은 단계의 상자를 reject box로 바꿉니다.¦¦{"type": "cmd.judge", "task_id": "T-0001", "robot_id": "robot1", "step": 2, "result": "____", "decided_by": "operator"}
`);
add("robot", String.raw`
2¦5 GHz 와이파이가 2.4 GHz보다 나은 점과 못한 점을 차례로 고르면?¦대체로 덜 붐비고 빠르다, 벽에 막히면 약하다¦더 멀리 간다, 속도가 느리다¦전기를 안 쓴다, 사진을 못 보낸다¦벽을 잘 지나간다, 기기를 한 대만 붙인다¦2.4 GHz는 멀리 가지만 블루투스와 이웃 공유기가 함께 써서 붐비기 쉽습니다.
3¦1호기와 PC를 5 GHz로 옮기니 화면이 늦는 시간의 가운데 값이 0.79초에서 0.09초가 됐고, 10분 동안 끊기지 않았습니다. 바르게 말한 것은?¦이번 10분은 나았고, 더 오래 봐야 한다¦이제 강의실 어디서나 끊기지 않는다¦0.09초보다 늦은 때는 한 번도 없었다¦2호기도 똑같이 좋아졌다¦가운데 값은 절반이 그보다 늦었다는 뜻이기도 합니다. 한 자리에서 잰 10분만으로 늘 그렇다고 할 수 없습니다.
4¦PC와 로봇 가운데 PC만 5 GHz로 옮겼는데 여전히 느립니다. 가장 알맞은 생각은?¦로봇이 아직 붐비는 2.4 GHz에 있으면 그 구간이 느리다¦PC가 빨라졌으니 로봇의 카메라가 고장이다¦와이파이는 속도와 관계가 없다¦PC를 2.4 GHz로 되돌리면 두 배로 빨라진다¦글은 로봇에서 공유기, 공유기에서 PC로 두 번 건너갑니다. 느린 구간 하나가 전체를 늦춥니다.
`, "#now-1229");
add("ai", String.raw`
1¦값을 크기순으로 놓았을 때 한가운데에 있는 값은?¦중앙값(가운데 값)¦평균¦최댓값¦최빈값¦가끔 아주 큰 값이 섞여도 잘 흔들리지 않습니다. 화면이 늦는 시간을 잴 때 함께 봅니다.
2¦늦은 시간을 재니 0.1, 0.1, 0.1, 0.1, 4.6초였습니다. 평균과 가운데 값은?¦평균 1.0초, 가운데 값 0.1초¦평균 0.1초, 가운데 값 1.0초¦둘 다 1.0초¦평균 4.6초, 가운데 값 0.1초¦합 5.0 ÷ 5 = 1.0입니다. 둘이 크게 다르면 가끔 아주 늦은 때가 있다는 뜻입니다.
2¦?¦불량을 정상으로 넘기는 실수와, 정상을 한 번 더 확인하는 수고는 똑같이 나쁘다.¦0¦불량을 놓치는 쪽이 더 나쁘면, 애매한 것을 사람에게 더 많이 넘기도록 기준을 정합니다.
3¦흐린 X 큐브 하나의 정상 점수가 0.77로 나왔습니다. 정상으로 지나가지 않게 하려면?¦정상 기준 hi를 0.75에서 0.80으로 올린다¦정상 기준 hi를 0.75에서 0.70으로 내린다¦불량 기준 lo를 0.30에서 0.10으로 내린다¦그 사진을 시험 사진에서 뺀다¦0.77이 0.80보다 작아 애매로 넘어갑니다. 정상 큐브가 애매로 얼마나 늘어나는지도 함께 봅니다.
3¦파란 큐브에 붙인 X만 배운 모델에게 빨간 큐브의 X를 물었습니다. 알맞은 생각은?¦틀릴 수 있으니 따로 시험한다¦X는 같으니 정확도도 똑같다¦색이 다르면 언제나 불량이라고 한다¦시험하지 않고 점수 기준만 낮춘다¦그래서 모델 말고 '흰 바탕 속 검은 무늬가 있나'도 한 번 더 봅니다.
3¦AI가 애매한 사진에도 "모름"이라고 거의 답하지 않습니다. 이 AI를 쓰는 안전한 방법은?¦의견만 보여 주고 마지막은 사람이 정한다¦대답이 확실하니 AI에게 모두 맡긴다¦모름이라고 할 때까지 같은 사진을 다시 보낸다¦AI의 답을 거꾸로 뒤집어 쓴다¦자신 있게 말하는 것과 맞는 것은 다릅니다. 실제 사진으로 맞는 비율을 잰 뒤에 맡길지 정합니다.
3¦겹친 물체를 하나만 남기는 처리 때문에 "파란 큐브"와 "X 큐브" 중 하나가 사라졌습니다. 판정에 생기는 문제는?¦불량을 정상으로 볼 수 있다¦사진의 크기가 두 배로 늘어난다¦큐브의 실제 색이 바뀐다¦모델이 처음부터 다시 배운다¦같은 자리에 겹친 상자를 지우는 것이 NMS입니다. 판정에는 두 종류의 점수가 모두 필요합니다.
4¦X 없는 큐브 1,807개가 모두 잘 나왔는데, 대부분 학습에 쓴 사진입니다. 어떻게 보고해야 하나요?¦학습에 안 쓴 사진의 결과를 따로 앞에 적는다¦개수가 많은 이 결과만 적는다¦두 결과를 더해 하나의 정확도로 적는다¦잘 나왔으니 시험 사진은 필요 없다고 적는다¦이미 본 문제로 친 시험은 실제보다 점수가 높게 나옵니다.
4¦카메라로 큐브 가까이 갈수록 거리가 1~2 cm 모자라게 나옵니다. 화면을 보니 큐브 아래쪽이 잘려 있습니다. 알맞은 처방은?¦큐브가 다 보이는 높이에서 잰 값을 쓴다¦잘린 화면의 값을 더 여러 번 읽어 평균 낸다¦큐브 색의 범위를 넓힌다¦바퀴를 더 빨리 돌린다¦같은 쪽으로 틀린 값은 여러 번 재서 평균 내도 그대로 틀립니다.
`);
add("git", String.raw`
1¦고치기 전에 파일의 사본을 만드는 가장 큰 까닭은?¦잘못되면 바로 되돌리려고¦파일을 빨리 열려고¦이름을 예쁘게 바꾸려고¦저장 공간을 채우려고¦로봇 안의 파일은 저장소에 없는 것도 있어 사본이 없으면 되돌릴 수 없습니다.
2¦md5sum으로 두 파일의 지문이 같다는 것을 봤습니다. 알 수 있는 것은?¦두 파일의 내용이 같다¦두 파일의 이름이 같다¦두 파일을 만든 날이 같다¦두 파일에 오류가 없다¦로봇에 넣은 파일이 보낸 것과 같은지 확인할 때 씁니다. 내용이 옳은지는 알려 주지 않습니다.
2¦apt-get install에 -s를 붙이면?¦깔지 않고 바뀔 것만 보여 준다¦묻지 않고 바로 깐다¦깔린 것을 모두 지운다¦가장 빠른 서버를 골라 깐다¦simulate의 줄임입니다. 딸린 부품이 엉뚱한 판으로 바뀌는지 먼저 봅니다.
2¦kill -STOP과 kill -CONT의 뜻은 차례로?¦잠깐 세운다, 다시 이어 간다¦완전히 끝낸다, 새로 켠다¦천천히 돌린다, 빨리 돌린다¦목록에 넣는다, 목록에서 뺀다¦프로그램이 멈춘 상황을 일부러 만들어 감시가 알아채는지 볼 때 씁니다.
3¦우분투 22.04 로봇의 설치 목록에 noble이라는 이름이 많이 보입니다. 무엇이 문제인가요?¦noble은 24.04의 이름이라 맞지 않는 꾸러미가 깔릴 수 있다¦noble은 22.04의 이름이라 아무 문제가 없다¦noble은 비밀번호라서 바꿔야 한다¦noble은 로봇의 이름이라 두 대가 섞인다¦22.04의 이름은 jammy입니다.
3¦PR 여러 커밋을 하나로 합쳐 머지(squash)하면 main에는?¦커밋 하나가 새로 생긴다¦가지의 커밋이 모두 그대로 들어간다¦아무 커밋도 생기지 않는다¦가지의 이름만 남는다¦PR 하나가 한 줄이 되어 되돌리기 쉽습니다. 우리 팀은 이 방법만 씁니다.
3¦=¦md5.txt에 적힌 지문과 지금 파일이 모두 같은지 확인하세요.¦-c ;; --check¦파일마다 OK나 FAILED가 나옵니다.¦¦md5sum ____ md5.txt
3¦=¦config.yaml의 사본을 config.yaml.bak이라는 이름으로 만드세요.¦cp¦mv는 이름을 바꾸는 것이라 원본이 남지 않습니다.¦¦____ config.yaml config.yaml.bak
4¦=¦5초 안에 끝나지 않으면 그만두게 하면서 ros2 node list를 실행하세요.¦timeout 5 ros2 node list ;; timeout 5s ros2 node list¦로봇이 답하지 않을 때 화면이 끝없이 기다리지 않게 합니다.
4¦=¦이름에 stop_guard가 든 프로그램의 번호와 명령 전체를 보세요. (pgrep)¦pgrep -af stop_guard ;; pgrep -fa stop_guard ;; pgrep -a -f stop_guard ;; pgrep -f -a stop_guard¦-f는 명령 전체에서 찾고, -a는 명령도 함께 보여 줍니다.
`);
add("old", String.raw`
1¦ROS 2의 노드들이 실제로 글을 주고받게 해 주는 아래쪽 통신 프로그램은?¦DDS¦SQL¦HTML¦YOLO¦Fast-DDS와 CycloneDDS가 있고, 설정으로 바꿔 쓸 수 있습니다.
2¦토픽과 서비스의 다른 점은?¦토픽은 계속 흘려보내고, 서비스는 묻고 답을 받는다¦토픽은 묻고 답을 받고, 서비스는 계속 흘려보낸다¦토픽은 로봇 한 대, 서비스는 두 대에서 쓴다¦토픽은 숫자만, 서비스는 글자만 보낸다¦배터리 값은 토픽으로 흘러오고, 서보의 온도는 물어서 답을 받습니다.
2¦어떤 노드가 일을 한 번에 하나씩만 처리합니다. 한 일이 끝나지 않으면?¦뒤에 온 일이 모두 기다린다¦뒤에 온 일이 먼저 처리된다¦노드가 저절로 둘로 늘어난다¦뒤에 온 일은 다른 로봇이 한다¦모터 보드 프로그램에서 정지가 막힌 까닭입니다. 그래서 기다리는 시간에 끝을 정합니다.
3¦QoS의 TRANSIENT_LOCAL과 VOLATILE의 다른 점은?¦앞의 것은 늦게 붙은 쪽에도 마지막 글을 주고, 뒤의 것은 안 준다¦앞의 것은 빠르고, 뒤의 것은 순서를 반드시 지킨다¦앞의 것은 로봇 안에서만, 뒤의 것은 밖에서만 쓴다¦앞의 것은 지도에만, 뒤의 것은 카메라에만 쓴다¦지도처럼 한 번 보내는 것은 남겨 두면 좋지만, 옛 바퀴 명령이 뒤늦게 전해지면 위험합니다.
3¦바퀴를 멈추는 장치를 프로그램 여러 개(에이전트, stop_guard, 바퀴 감시)로 나눠 둔 까닭은?¦하나가 멈춰도 다른 것이 0을 보낼 수 있어서¦한 프로그램에 적을 수 있는 줄 수가 모자라서¦많이 켤수록 바퀴가 빨라져서¦로봇마다 하나씩 나눠 쓰려고¦보는 것도 저마다 다릅니다. 다만 모두 모터 보드 프로그램을 거치므로 그것이 막히면 함께 막힙니다.
3¦=¦ROS 2가 CycloneDDS를 쓰게 하는 환경 변수의 값을 채우세요.¦rmw_cyclonedds_cpp¦Fast-DDS는 rmw_fastrtps_cpp입니다. 프로그램을 켜기 전에 정해야 합니다.¦¦export RMW_IMPLEMENTATION=____
3¦=¦/ros_robot_controller/init_finish 서비스에 한 번 물어 답이 오는지 보세요.¦call¦답이 오면 프로그램은 살아 있는 것입니다. 바퀴가 서 있을 때만 해 봅니다.¦¦ros2 service ____ /ros_robot_controller/init_finish std_srvs/srv/Trigger
4¦=¦지금 어떤 통신 프로그램을 쓰게 정해져 있는지 RMW_IMPLEMENTATION 값을 화면에 보이게 하세요.¦echo $RMW_IMPLEMENTATION ;; printenv RMW_IMPLEMENTATION¦빈칸이면 정하지 않은 것이라 기본 프로그램을 씁니다.
4¦=¦지금 부를 수 있는 서비스의 목록을 보세요.¦ros2 service list¦토픽 목록은 ros2 topic list입니다.
`);
add("web", String.raw`
2¦사진을 올렸더니 201이 왔습니다. 뜻은?¦새것이 만들어졌다¦로그인이 필요하다¦파일이 너무 크다¦서버가 꺼져 있다¦관제 서버는 사진을 저장하고 장부에 적은 뒤에야 201과 사진 번호를 줍니다.
2¦파일이 너무 커서 받지 않을 때 쓰는 상태 코드는?¦413¦201¦404¦302¦415는 받지 않는 형식, 401은 누구인지 확인되지 않음입니다.
2¦WebSocket에서 ping과 pong을 주고받는 까닭은?¦상대가 아직 있는지 알려고¦글을 더 예쁘게 보이려고¦비밀번호를 바꾸려고¦사진을 작게 줄이려고¦와이파이가 끊겨 사라진 화면은 '나간다'는 말을 못 합니다. 물어봐야 압니다.
3¦읽지 못하는 화면 하나에 보낼 글이 끝없이 쌓입니다. 서버를 지키는 방법은?¦쌓는 양에 끝을 정하고, 차면 그 화면만 끊는다¦모든 화면을 함께 끊는다¦쌓인 글을 모두 두 번씩 다시 보낸다¦그 화면이 돌아올 때까지 서버를 멈춘다¦우리 관제 서버는 화면마다 200통까지만 쌓습니다. 한 화면 때문에 메모리가 다 차는 일을 막습니다.
3¦공개 사이트의 로그인 화면 코드를 누가 고쳐도 비공개 파일을 못 받게 하려면 어디서 막아야 하나요?¦파일을 내주는 서버(DB) 쪽 규칙¦화면의 버튼을 숨기는 CSS¦화면 코드의 if 문¦파일 이름을 어렵게 짓기¦브라우저에 있는 코드는 누구나 고칠 수 있습니다. 관제 판과 학습 노트가 이 방식입니다.
4¦화면이 물음을 보여 준 뒤 새 물음으로 바뀌었는데, 사람은 옛 사진을 보고 답을 눌렀습니다. 어떻게 막나요?¦사진과 함께 받은 번호를 답에 넣는다¦누른 순간의 가장 새 번호를 답에 넣는다¦답을 두 번 눌러야 보내지게 한다¦사진을 화면에 더 크게 보여 준다¦서버는 번호가 다르면 거절합니다. 누를 때 새로 읽으면 안 본 사진에 답한 것이 됩니다. 우리 약속에서는 ask_id가 이 번호입니다.
`);
add("sql", String.raw`
2¦성공률에서 사람이 버린 작업(cancelled)을 빼고 세려면 조건을 어떻게 적나요?¦where result in ('done', 'failed')¦where result = 'cancelled'¦where result is null¦where result not in ('done', 'failed')¦끝난 것 가운데 성공과 실패만 남긴 뒤 비율을 냅니다.
3¦성공률(%)을 바르게 구하는 식은? (done과 failed만 남은 표)¦avg(case when result = 'done' then 100.0 else 0 end)¦count(result) * 100.0¦max(case when result = 'done' then 100.0 else 0 end)¦sum(case when result = 'done' then 100.0 else 0 end)¦성공을 100, 실패를 0으로 놓고 평균을 내면 비율이 됩니다. sum은 줄 수로 나눠야 합니다.
4¦"로봇 한 대에 진행 중인 작업은 하나"를 DB가 지키게 하려면? (PostgreSQL)¦진행 중인 줄에만 걸리는 유일 인덱스를 만든다¦robot_id를 표 전체에서 유일하게 만든다¦조회할 때마다 limit 1을 붙인다¦작업이 끝나면 줄을 지운다¦create unique index … on task (robot_id) where status = 'running' 처럼 조건을 붙입니다. 표 전체에 걸면 끝난 작업 때문에 새 작업을 못 넣습니다.
`);

/* 풀 때마다 숫자나 이름이 바뀌는 문제 */
const G = (k, lv, id, make) => M[k].push({lv, id, make:R => { const m = make(R); m.lv = lv; return m; }});
const four = (R, right, cands) => { const out = []; R.shuffle(cands).map(String).forEach(x => { if (x !== String(right) && !out.includes(x) && out.length < 3) out.push(x); });
  if (out.length < 3 && isNaN(Number(right))) throw new Error("오답이 모자람: " + right);
  for (let d = 1; out.length < 3; d++) [Number(right) + d, Number(right) - d].forEach(x => { if (x >= 0 && out.length < 3 && !out.includes(String(x))) out.push(String(x)); });
  return [String(right)].concat(out); };
const Q = (R, q, right, cands, why, o) => ({q, c:four(R, right, cands), a:0, why, ...(o || {})});
const L = a => "[" + a.join(", ") + "]";
const pyq = (R, q, code, right, cands, why) => Q(R, q, right, cands, why, {code, v:{chk:"py"}});

G("sql", 1, "m-sql-in", R => { const v = Array.from({length:6}, () => R.pick([10, 20, 30, 40])), p = R.sample([10, 20, 30, 40], 2), a = v.filter(x => p.includes(x)).length;
  return Q(R, `deptno가 ${v.join(", ")}인 6줄에서 where deptno in (${p.join(", ")}) 는 몇 줄인가요?`, a, [6 - a, 2, 6, a + 1], "목록 가운데 하나와 같으면 고릅니다.", {v:{chk:`pg:select count(*) from (values ${v.map(x => `(${x})`)}) t(d) where d in (${p})`}}); });
G("sql", 2, "m-sql-dist", R => { const v = Array.from({length:6}, () => R.pick(["A", "B", "C", "D"])), a = new Set(v).size;
  return Q(R, `job이 ${v.join(", ")}인 6줄에서 select count(distinct job) 의 결과는?`, a, [6, a + 1, a - 1, 1], "겹치는 값은 한 번만 셉니다.", {v:{chk:`pg:select count(distinct j) from (values ${v.map(x => `('${x}')`)}) t(j)`}}); });
G("sql", 2, "m-sql-round", R => { const n = (R.int(1000, 9999) / 100), d = R.pick([0, 1]), a = d ? (Math.round((n + 1e-9) * 10) / 10).toFixed(1) : String(Math.round(n + 1e-9)), f = (Math.floor(n * 10 ** d) / 10 ** d).toFixed(d);
  return Q(R, `select round(${n.toFixed(2)}, ${d}) 의 결과는?`, a, [f, (Number(a) + 1).toFixed(d), n.toFixed(2), (Number(a) - 1).toFixed(d), (Number(a) + 10).toFixed(d)], `소수 ${d ? "첫째 자리까지" : "없이"} 반올림합니다.`, {v:{chk:`pg:select round(${n.toFixed(2)}, ${d})`}}); });
G("sql", 3, "m-sql-case", R => { const v = R.sample([800, 1200, 1900, 2100, 2600, 3100, 3900, 5000], 5), t = R.pick([2000, 2500, 3000]), a = v.filter(x => x >= t).length;
  return Q(R, `sal이 ${v.join(", ")}일 때 select sum(case when sal >= ${t} then 1 else 0 end) 의 결과는?`, a, [5 - a, 5, a + 1, 0], "조건에 맞으면 1을 더하니 맞는 줄의 수가 됩니다.", {v:{chk:`pg:select sum(case when s >= ${t} then 1 else 0 end) from (values ${v.map(x => `(${x})`)}) t(s)`}}); });
G("sql", 4, "m-sqlT-like", R => { const c = R.pick(["S", "K", "M", "B"]), [d, p] = R.pick([[`${c}(으)로 시작하는`, `${c}%`], [`${c}(으)로 끝나는`, `%${c}`], [`${c}이(가) 들어가는`, `%${c}%`], [`두 번째 글자가 ${c}인`, `_${c}%`]]);
  return {q:`[직접 입력] emp 표에서 이름(ename)이 ${d} 사원의 ename을 조회하세요.`, ans:[`select ename from emp where ename like '${p}'`], a:1, sql:1, why:"%는 글자 여러 개(0개도 됨), _는 딱 한 글자입니다.", v:{chk:"run"}}; });
G("sql", 4, "m-sqlT-having", R => { const n = R.int(2, 5), [f, w] = R.pick([["count(*)", `사원 수가 ${n}명 이상인`], ["avg(sal)", `평균 급여가 ${n * 500} 이상인`], ["sum(sal)", `급여 합계가 ${n * 1000} 이상인`]]), x = f === "count(*)" ? n : f === "avg(sal)" ? n * 500 : n * 1000;
  return {q:`[직접 입력] emp 표에서 부서번호(deptno)로 묶어 ${w} 부서번호만 조회하세요.`, ans:[`select deptno from emp group by deptno having ${f} >= ${x}`], a:1, sql:1, why:"묶은 뒤의 조건은 having입니다.", v:{chk:"run"}}; });
G("sql", 4, "m-sqlT-ins", R => { const n = R.pick([50, 60, 70, 80]), d = R.pick(["개발부", "기획부", "홍보부", "품질부"]), l = R.pick(["서울", "부산", "대전", "인천"]);
  return {q:`[직접 입력] dept 표에 ${n}, '${d}', '${l}' 한 줄을 넣으세요. (칸 이름 없이)`, ans:[`insert into dept values (${n}, '${d}', '${l}')`], a:1, sql:1, why:"칸 순서대로 모두 적으면 칸 이름을 생략할 수 있습니다.", v:{chk:"run"}}; });

G("sqld", 1, "m-sqld-mod", R => { const a = R.int(11, 60), b = R.int(3, 9), k = R.int(0, 2), [f, p, r] = [[`MOD(${a}, ${b})`, `mod(${a},${b})`, a % b], [`FLOOR(${a} / ${b})`, `floor(${a}.0/${b})`, Math.floor(a / b)], [`CEIL(${a} / ${b})`, `ceil(${a}.0/${b})`, Math.ceil(a / b)]][k];
  return Q(R, `[기본] SELECT ${f} FROM DUAL 의 결과는? (Oracle)`, r, [a % b, Math.floor(a / b), Math.ceil(a / b), (a / b).toFixed(1), r + 2], "MOD는 나머지, FLOOR는 내림, CEIL은 올림입니다.", {v:{chk:`pg:select ${p}`}}); });
G("sqld", 2, "m-sqld-substr", R => { const w = R.pick(["DATABASE", "NORMALIZE", "RELATION", "SEQUENCE"]), s = R.int(2, 4), n = R.int(2, 3), a = w.substr(s - 1, n);
  return Q(R, `[기본] SUBSTR('${w}', ${s}, ${n})의 결과는? (Oracle)`, a, [w.substr(s, n), w.substr(s - 2, n), w.substr(s - 1, n + 1), w.slice(-n), w.substr(s - 1, n - 1)], `${s}번째 글자부터 ${n}글자입니다. 첫 글자가 1번입니다.`, {v:{chk:`pg:select substr('${w}',${s},${n})`}}); });
G("sqld", 2, "m-sqld-logic", R => { const v = [R.int(1, 9), null, R.int(10, 19), R.int(20, 29)], t = R.pick([10, 15, 20]), op = R.pick([">", "<", "<>"]), f = x => x !== null && (op === ">" ? x > t : op === "<" ? x < t : x !== t), a = v.filter(f).length;
  return Q(R, `[기본] C1이 ${v.map(x => x === null ? "NULL" : x).join(", ")}일 때 WHERE C1 ${op} ${t} 는 몇 줄인가요?`, a, [a + 1, 4 - a, 4, 0, 1, 2, 3], "NULL은 견준 결과가 '알 수 없음'이라 나오지 않습니다.", {v:{chk:`pg:select count(*) from (values ${v.map(x => `(${x === null ? "null::int" : x})`)}) t(c) where c ${op} ${t}`}}); });
G("sqld", 3, "m-sqld-cum", R => { const v = R.sample([10, 20, 30, 40, 50, 60, 70], 4), i = R.int(1, 2), a = v.slice(0, i + 1).reduce((x, y) => x + y, 0);
  return Q(R, `[활용] ID 1~4의 SAL이 차례로 ${v.join(", ")}입니다. SUM(SAL) OVER (ORDER BY ID)의 ${i + 1}번째 줄 값은?`, a, [v[i], v.reduce((x, y) => x + y, 0), a - v[0], a + v[i + 1]], `처음부터 지금 줄까지 더합니다. ${v.slice(0, i + 1).join(" + ")} = ${a}`, {v:{chk:`pg:select s from (select i, sum(v) over(order by i) s from (values ${v.map((x, k) => `(${k + 1},${x})`)}) t(i,v)) q where i=${i + 1}`}}); });
G("sqld", 3, "m-sqld-lag", R => { const v = R.sample([100, 200, 300, 400, 500, 600], 4), k = R.int(1, 2), m = R.int(0, 1), i = m ? R.int(0, 3 - k) : R.int(k, 3), a = m ? v[i + k] : v[i - k];
  return Q(R, `[활용] ID 1~4의 SAL이 차례로 ${v.join(", ")}입니다. ${m ? "LEAD" : "LAG"}(SAL, ${k}) OVER (ORDER BY ID)의 ID ${i + 1} 줄 값은?`, a, v.concat("NULL"), `${m ? "LEAD는 뒤" : "LAG은 앞"}로 ${k}줄 떨어진 값입니다.`, {v:{chk:`pg:select s from (select i, ${m ? "lead" : "lag"}(v, ${k}) over(order by i) s from (values ${v.map((x, n) => `(${n + 1},${x})`)}) t(i,v)) q where i=${i + 1}`}}); });
G("sqld", 4, "m-sqld-part", R => { const t = R.shuffle([10, 10, 10, 20, 20]).map((d, i) => ({i:i + 1, d, s:R.pick([1, 2, 3, 4, 5]) * 1000})), n = R.pick(["RANK", "DENSE_RANK"]), a = t.filter(x => t.filter(y => y.d === x.d && y.s > x.s).length === 0).length;
  return Q(R, `[활용] 부서마다 ${n}() OVER (PARTITION BY DEPTNO ORDER BY SAL DESC)가 1인 줄은 모두 몇 줄인가요?`, a, [1, 2, 3, 5, a + 1], "부서마다 가장 많은 급여와 같은 사람을 모두 셉니다. 공동 1등이면 여러 줄입니다.", {code:`EMP : (DEPTNO, SAL) = ${t.map(x => `(${x.d}, ${x.s})`).join(", ")}`, v:{chk:`pg:select count(*) from (select ${n.toLowerCase()}() over(partition by d order by s desc) r from (values ${t.map(x => `(${x.d},${x.s})`)}) t(d,s)) q where r=1`}}); });

G("py", 1, "m-py-prec", R => { const a = R.int(2, 9), b = R.int(2, 9), c = R.int(2, 9), k = R.int(0, 1), e = k ? `(${a} + ${b}) * ${c}` : `${a} + ${b} * ${c}`, r = k ? (a + b) * c : a + b * c;
  return pyq(R, `이 코드를 실행하면? (${e})`, `print(${e})`, r, [(a + b) * c, a + b * c, a * b + c, a + b + c, r + 1], "곱셈이 덧셈보다 먼저이고, 괄호가 있으면 괄호부터입니다."); });
G("py", 1, "m-py-len", R => { const li = R.sample([1, 2, 3, 4, 5, 6, 7], R.int(3, 5)), x = R.pick([8, 9]);
  return pyq(R, "이 코드를 실행하면? (append 뒤의 길이)", `li = ${L(li)}\nli.append(${x})\nprint(len(li))`, li.length + 1, [li.length, x, li.length + 2, li[0]], "append는 끝에 하나를 더합니다."); });
G("py", 2, "m-py-count", R => { const w = R.pick(["banana", "mississippi", "programming", "database", "assessment"]), c = R.pick([...new Set(w)]), n = [...w].filter(x => x === c).length;
  return pyq(R, `이 코드를 실행하면? ('${c}'의 개수)`, `print('${w}'.count('${c}'))`, n, [w.length, w.indexOf(c), n + 1, n - 1].filter(x => x >= 0), "count는 들어 있는 횟수를 셉니다."); });
G("py", 2, "m-py-dict", R => { const k = R.sample(["a", "b", "c"], 3), v = R.sample([1, 2, 3, 4, 5, 6], 3), n = R.int(1, 5), a = v[0] + n + v[2];
  return pyq(R, "이 코드를 실행하면? (딕셔너리 값 고치기)", `d = {'${k[0]}': ${v[0]}, '${k[1]}': ${v[1]}, '${k[2]}': ${v[2]}}\nd['${k[0]}'] += ${n}\nprint(d['${k[0]}'] + d['${k[2]}'])`, a, [a - n, a + v[1], v[0] + v[2] + v[1], n + v[2], a + 1], `${v[0]} + ${n} = ${v[0] + n}, 여기에 ${v[2]}를 더합니다.`); });
G("py", 3, "m-py-func", R => { const a = R.int(2, 5), b = R.int(2, 4), f = n => n <= 1 ? 1 : n * f(n - 1);
  return pyq(R, `이 코드를 실행하면? (자기를 부르는 함수, ${a}와 ${b})`, `def f(n):\n    if n <= 1:\n        return 1\n    return n * f(n - 1)\nprint(f(${a}) + ${b})`, f(a) + b, [f(a), a + b, a * b, f(a) * b, f(a) + b + 1], `f(${a})은 ${Array.from({length:a}, (_, i) => a - i).join(" × ")} = ${f(a)}입니다.`); });
G("py", 3, "m-py-zip", R => { const a = R.sample([1, 2, 3, 4, 5, 6], 3), b = R.sample([1, 2, 3, 4, 5, 6], R.int(2, 3)), r = b.reduce((s, y, i) => s + a[i] * y, 0);
  return pyq(R, "이 코드를 실행하면? (zip으로 곱해 더하기)", `a = ${L(a)}\nb = ${L(b)}\nprint(sum(x * y for x, y in zip(a, b)))`, r, [r + a[2], a.concat(b).reduce((s, x) => s + x, 0), r - 1, r + 10], b.length < 3 ? "zip은 짧은 쪽에서 멈춥니다." : "같은 자리끼리 곱해 더합니다."); });
G("py", 4, "m-py-set", R => { const a = R.sample([1, 2, 3, 4, 5, 6], 4), b = R.sample([3, 4, 5, 6, 7, 8], 4), [o, f] = R.pick([["|", () => new Set(a.concat(b)).size], ["&", () => a.filter(x => b.includes(x)).length], ["-", () => a.filter(x => !b.includes(x)).length], ["^", () => a.filter(x => !b.includes(x)).length + b.filter(x => !a.includes(x)).length]]), r = f();
  return pyq(R, `이 코드를 실행하면? (집합 ${o})`, `a = {${a.join(", ")}}\nb = {${b.join(", ")}}\nprint(len(a ${o} b))`, r, [8, new Set(a.concat(b)).size, a.filter(x => b.includes(x)).length, 4, r + 1], "| 합집합, & 교집합, - 차집합, ^ 한쪽에만 있는 것입니다."); });
G("py", 4, "m-pyT-fstr", R => { const [n, k] = R.pick([["avg", 1], ["volt", 2], ["rate", 3], ["temp", 1]]);
  return {q:`[직접 입력] 변수 ${n}을(를) 소수 ${k}째 자리까지 보여 주는 f-문자열을 쓰세요. (다른 글 없이)`, ans:[`f'{${n}:.${k}f}'`], a:1, sql:2, why:`:.${k}f는 소수 ${k}자리까지 반올림해 보여 줍니다.`}; });

G("web", 1, "m-web-arr", R => { const v = R.sample([1, 2, 3, 4, 5, 6, 7, 8], 4), i = R.int(0, 3);
  return Q(R, `JavaScript에서 a = [${v.join(", ")}]일 때 a[${i}]는?`, v[i], v.concat("undefined"), "배열 번호는 0부터 셉니다.", {v:{chk:`js:[${v}][${i}]`}}); });
G("web", 2, "m-web-chain", R => { const v = R.sample([1, 2, 3, 4, 5, 6, 7, 8], 4), t = R.int(2, 5), m = R.int(2, 3), r = v.filter(x => x > t).map(x => x * m);
  return Q(R, `[${v.join(", ")}].filter(x => x > ${t}).map(x => x * ${m}) 의 결과는?`, L(r), [L(v.map(x => x * m)), L(v.filter(x => x > t)), L(v.filter(x => x <= t).map(x => x * m)), L(r.slice().reverse().concat(0)), L([r.length, m])], `${t}보다 큰 것만 남긴 뒤 ${m}을(를) 곱합니다.`, {v:{chk:`js:"["+[${v}].filter(x=>x>${t}).map(x=>x*${m}).join(", ")+"]"`}}); });
G("web", 2, "m-web-type", R => { const [e, a] = R.pick([["'5' + 3", "53"], ["'5' * 3", "15"], ["'5' - 3", "2"], ["5 + 3", "8"], ["'5' + '3'", "53"], ["Number('5') + 3", "8"]]);
  return Q(R, `JavaScript에서 ${e} 의 결과는?`, a, ["53", "15", "2", "8", "NaN"], "+는 한쪽이 글자면 이어 붙이고, -와 *는 숫자로 바꿔 계산합니다.", {v:{chk:`js:${e}`}}); });
G("web", 3, "m-web-reduce", R => { const v = R.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 4), s = R.pick([0, 10]), r = v.reduce((a, b) => a + b, s);
  return Q(R, `[${v.join(", ")}].reduce((a, b) => a + b, ${s}) 의 결과는?`, r, [r - s, r + 10, v.length, v[3] + s, r + 1], `처음 값 ${s}에 하나씩 더합니다.`, {v:{chk:`js:[${v}].reduce((a,b)=>a+b,${s})`}}); });
G("web", 4, "m-webT-prop", R => { const [c, p] = R.pick([["RobotCard", "name"], ["Alarm", "level"], ["TaskRow", "status"], ["Badge", "text"]]);
  return {q:`[직접 입력] React에서 ${c} 컴포넌트에 ${p}라는 값으로 변수 value를 넘기는 태그를 쓰세요. (스스로 닫는 꼴)`, ans:[`<${c} ${p}={value} />`, `<${c} ${p}={value}/>`], a:1, sql:2, why:`받는 쪽은 function ${c}({ ${p} }) 로 꺼냅니다.`}; });
G("web", 4, "m-webT-py", R => { const [c, d] = R.pick([["price", "models.IntegerField()"], ["created", "models.DateTimeField(auto_now_add=True)"], ["body", "models.TextField()"], ["done", "models.BooleanField(default=False)"]]), w = {price:"정수", created:"처음 만든 시각이 저절로 들어가는 날짜·시각", body:"긴 글", done:"처음 값이 False인 참/거짓"}[c];
  return {q:`[직접 입력] Django 모델에서 ${w} 칸 ${c}을(를) 만드는 줄을 쓰세요.`, ans:[`${c} = ${d}`], a:1, sql:2, why:"모델의 칸 하나가 표의 칸 하나입니다."}; });

G("ai", 1, "m-ai-acc", R => { const n = R.pick([20, 25, 50, 100]), k = R.int(Math.ceil(n * 0.6), n - 1), a = Math.round(k / n * 100);
  return Q(R, `사진 ${n}장 가운데 ${k}장을 맞혔습니다. 정확도는?`, a + "%", [k + (n === 100 ? 5 : 0) + "%", 100 - a + "%", a + 7 + "%", a - 6 + "%", a - 11 + "%"], `${k} ÷ ${n} = ${a}%`); });
G("ai", 2, "m-ai-soft", R => { const c = R.shuffle(["빨간 큐브", "파란 큐브", "초록 큐브", "피규어"]), v = R.pick([[0.61, 0.22, 0.12, 0.05], [0.48, 0.31, 0.14, 0.07], [0.83, 0.09, 0.05, 0.03]]), z = R.shuffle(c.map((x, i) => [x, v[i]])), a = c[0];
  return {q:`모델의 출력이 ${z.map(x => `${x[0]} ${x[1]}`).join(", ")}입니다. 모델의 답은?`, c:[a].concat(c.slice(1)), a:0, why:"확률이 가장 큰 것을 고릅니다. 가장 큰 값도 낮으면 사람에게 물어보게 할 수 있습니다."}; });
G("ai", 2, "m-ai-epoch", R => { const n = R.pick([200, 400, 600, 800]), b = R.pick([10, 20, 40]), e = R.pick([3, 5, 10]), a = n / b * e;
  return Q(R, `사진 ${n}장을 배치 ${b}로 ${e}에폭 학습하면 가중치를 모두 몇 번 고치나요?`, a, [n / b, n * e, n * e / 10 + 1, b * e, a * 2], `한 에폭에 ${n / b}번씩 ${e}번입니다.`); });
G("ai", 3, "m-ai-cos", R => { const [a, b, r, w] = R.pick([["(1, 0)", "(0, 1)", "0", "직각이라"], ["(1, 1)", "(2, 2)", "1", "길이는 달라도 방향이 같아"], ["(1, 0)", "(-1, 0)", "-1", "방향이 반대라"], ["(3, 4)", "(6, 8)", "1", "길이는 달라도 방향이 같아"], ["(2, 0)", "(0, 5)", "0", "직각이라"]]);
  return Q(R, `두 벡터 ${a}과 ${b}의 코사인 유사도는?`, r, ["0", "1", "-1", "0.5", "2"], `${w} ${r}입니다. 길이는 상관없고 방향만 봅니다.`); });
G("ai", 3, "m-ai-token", R => { const p = R.pick([500, 1000, 2000]), n = R.pick([100, 200, 500]), c = R.pick([1, 2, 3]), a = p * n * c / 1000000;
  return Q(R, `한 번에 ${p}토큰을 쓰는 요청을 ${n}번 보냅니다. 100만 토큰에 ${c}달러라면 모두 얼마인가요?`, a + "달러", [a * 10 + "달러", a / 2 + "달러", a * 100 + "달러", a * 3 + "달러"], `${p} × ${n} = ${(p * n).toLocaleString("en-US")}토큰입니다.`); });
G("ai", 4, "m-ai-f1", R => { const [p, r, f] = R.pick([[0.5, 1, "0.67"], [0.8, 0.8, "0.8"], [0.6, 0.9, "0.72"], [1, 0.25, "0.4"], [0.9, 0.3, "0.45"], [0.75, 0.6, "0.67"]]);
  return Q(R, `정밀도 ${p}, 재현율 ${r}일 때 F1 점수는 약 얼마인가요?`, f, [((p + r) / 2).toFixed(2), (p * r).toFixed(2), "0.95", "0.15", "0.55"], `2 × ${p} × ${r} ÷ (${p} + ${r}) = ${f}. 평균보다 낮은 쪽에 끌립니다.`, {v:{chk:`js:String(+(2*${p}*${r}/(${p}+${r})).toFixed(2))`}}); });

G("git", 2, "m-git-glob", R => { const f = ["a.py", "b.py", "main.py", "a.txt", "readme.md", "app.log", "b.log"], v = R.sample(f, 5), [g, re] = R.pick([["*.py", /\.py$/], ["*.log", /\.log$/], ["a*", /^a/], ["?.py", /^.\.py$/]]), a = v.filter(x => re.test(x)).length;
  return Q(R, `폴더에 ${v.join(", ")}가 있습니다. ls ${g} 에 걸리는 파일은 몇 개인가요?`, a, [0, 1, 2, 3, 4, 5], "*는 아무 글자나 여러 개, ?는 딱 한 글자입니다."); });
G("git", 3, "m-git-cron", R => { const h = R.int(1, 22), m = R.pick([0, 20, 30, 45]), [d, w] = R.pick([["*", "매일"], ["1", "월요일마다"], ["5", "금요일마다"], ["1-5", "월요일부터 금요일까지"]]), t = `${h}시 ${m}분`;
  return Q(R, `cron에 '${m} ${h} * * ${d}'라고 적으면 언제 실행되나요?`, `${w} ${t}`, [`${w} ${m}시 ${h}분`, `매월 ${h}일 ${m}분`, `${d === "*" ? "월요일마다" : "매일"} ${t}`, `${h}분마다`], "분, 시, 일, 월, 요일 순서입니다. 요일은 1이 월요일입니다."); });
G("git", 3, "m-git-tail", R => { const n = R.int(8, 15), a = R.int(4, 6), b = R.int(2, 3), r = a - b + 1;
  return Q(R, `1번부터 ${n}번까지 한 줄에 하나씩 적힌 파일이 있습니다. head -${a} f | tail -${b} 의 첫 줄은?`, r + "번", [a + "번", b + "번", n - b + 1 + "번", a + 1 + "번", "1번"], `앞의 ${a}줄 가운데 마지막 ${b}줄입니다.`); });
G("git", 4, "m-gitT-restore", R => { const f = R.pick(["app.py", "config.yaml", "index.html", "map.yaml"]), m = R.int(0, 2);
  return [{q:`[직접 입력] ${f}에 한, 아직 담지 않은 수정을 버리세요.`, ans:[`git restore ${f}`, `git checkout -- ${f}`, `git checkout ${f}`], a:1, why:"되살릴 수 없으니 git diff로 먼저 봅니다."},
    {q:`[직접 입력] 담아 둔(add) ${f}를 다시 빼세요. 수정한 내용은 남깁니다.`, ans:[`git restore --staged ${f}`, `git reset ${f}`, `git reset HEAD ${f}`], a:1, why:"--staged는 담은 것만 취소합니다."},
    {q:`[직접 입력] ${f}의 줄마다 누가 고쳤는지 보세요.`, ans:[`git blame ${f}`], a:1, why:"왜 이렇게 됐는지 커밋을 찾아볼 때 씁니다."}][m]; });

G("robot", 2, "m-rb-action", R => { const c = R.pick(["red", "blue", "green"]), k = R.int(0, 4), v = [`move('${c} cube')`, `pick('${c} cube')`, `inspect('${c} cube')`, `move('${c} box')`, `place('${c} box')`], w = ["큐브 앞으로 간다", "큐브를 집는다", "X 표시를 살핀다", "수거함 앞으로 간다", "수거함에 넣는다"];
  return Q(R, `선별 동작 목록의 단계 번호가 0부터일 때, ${k}번 단계 ${v[k]} 는 무엇을 하나요?`, w[k], w, "이동 → 집기 → 살펴보기 → 이동 → 놓기 순서입니다."); });
G("robot", 2, "m-rb-state", R => { const S = [["idle", "쉬는 중"], ["moving", "이동 중"], ["picking", "집는 중"], ["placing", "놓는 중"], ["waiting", "기다리는 중"], ["manual", "정비 화면이 조종하는 중"], ["error", "오류"]], [a, b] = R.pick(S);
  return Q(R, `로봇 상태 '${b}'에 해당하는 낱말은?`, a, S.map(x => x[0]), S.map(x => `${x[0]} ${x[1]}`).join(", ") + "입니다."); });
G("robot", 3, "m-rb-prog", R => { const w = [1, 2, 3, 2].map(() => R.int(1, 3)), s = R.shuffle(["merged", "merged", "done", "doing"]), t = w.reduce((a, b) => a + b, 0), g = w.reduce((a, x, i) => a + (s[i] === "merged" ? x : 0), 0), d = w.reduce((a, x, i) => a + (s[i] !== "doing" ? x : 0), 0), f = x => Math.round(x / t * 100) + "%";
  return Q(R, `할 일 네 개의 무게와 상태가 ${w.map((x, i) => `${x}(${s[i]})`).join(", ")}입니다. 진행도는? (반올림)`, f(g), [f(d), "50%", "75%", "100%", f(t - g), "5%"], `merged만 셉니다. 무게 ${g} ÷ 전체 ${t} = ${f(g)}`); });
G("robot", 3, "m-rb-batt", R => { const v = R.sample([6.7, 6.9, 7.1, 7.4, 7.8], 2), st = R.pick([["idle", "idle"], ["idle", "moving"], ["moving", "idle"]]), ok = i => st[i] === "idle" && v[i] >= 7, a = ok(0) && ok(1) ? "둘 다 줄 수 있다" : ok(0) ? "1호기" : ok(1) ? "2호기" : "줄 로봇이 없다";
  return Q(R, `1호기는 ${st[0]}, ${v[0].toFixed(1)} V이고 2호기는 ${st[1]}, ${v[1].toFixed(1)} V입니다. 관제가 새 집기 작업을 줄 수 있는 로봇은?`, a, ["1호기", "2호기", "둘 다 줄 수 있다", "줄 로봇이 없다"], "관제의 기준은 쉬고 있고(idle) 배터리가 7.0 V 이상인 것입니다. 로봇은 집기 전에 자기 기준으로 한 번 더 봅니다."); });
G("robot", 4, "m-rb-lost", R => { const t0 = R.int(10, 40), last = t0 + R.pick([2, 2.5, 3, 3.5]), a = (last + 1).toFixed(1);
  return Q(R, `로봇이 ${t0}.0초부터 0.5초마다 신호를 받다가 ${last.toFixed(1)}초의 것이 마지막이었습니다. 끊김 기준이 1.0초면 언제 멈추나요?`, a + "초", [(last + 0.5).toFixed(1) + "초", (last + 3).toFixed(1) + "초", (last + 2).toFixed(1) + "초", last.toFixed(1) + "초"], `마지막 신호에서 1.0초가 지난 ${a}초입니다.`); });

G("old", 2, "m-od-lidar", R => { const v = R.sample([0.18, 0.25, 0.34, 0.48, 0.62, 0.9, 1.3], 4), a = Math.min(...v) < 0.3 ? "멈춘다" : "계속 간다";
  return {q:`앞쪽 라이다 값이 ${v.join(", ")} m입니다. 0.3 m보다 가까우면 멈추게 했다면 로봇은?`, c:[a === "멈춘다" ? "멈춘다. 가장 가까운 값이 기준보다 작다" : "계속 간다. 가장 가까운 값이 기준보다 크다", a === "멈춘다" ? "계속 간다. 평균이 기준보다 크다" : "멈춘다. 값이 네 개나 있다", "뒤로 끝까지 간다. 값이 모두 다르다", "지도를 다시 그린다. 값이 소수다"], a:0, why:`평균이 아니라 가장 가까운 값(${Math.min(...v)} m)을 봅니다.`}; });
G("old", 3, "m-od-pixel", R => { const c = 320, x = R.pick([200, 260, 290, 350, 400, 460]), d = Math.abs(x - c), s = x < c ? "왼쪽" : "오른쪽";
  return Q(R, `가로 640인 화면에서 블록의 가운데가 x = ${x}입니다. 화면 가운데(320)에서 보면 블록은?`, `${s}으로 ${d}픽셀`, [`${s === "왼쪽" ? "오른쪽" : "왼쪽"}으로 ${d}픽셀`, `${s}으로 ${x}픽셀`, `${s}으로 ${d + 40}픽셀`, "가운데에 있다"], `${x} - 320 = ${x - c}. 음수면 왼쪽입니다.`); });
G("old", 4, "m-od-pose", R => { const x = R.int(1, 5) / 10, y = R.int(1, 5) / 10, d = R.pick([0.2, 0.3, 0.4]), [w, dx, dy] = R.pick([["0", 1, 0], ["1.57", 0, 1], ["3.14", -1, 0], ["-1.57", 0, -1]]), f = v => (Math.round(v * 10) / 10 + 0).toFixed(1), a = `(${f(x + dx * d)}, ${f(y + dy * d)})`;
  return Q(R, `로봇이 (${f(x)}, ${f(y)})에서 yaw ${w}로 서 있습니다. 앞으로 ${d} m 가면 어디인가요?`, a, [[1, 0], [0, 1], [-1, 0], [0, -1]].map(k => `(${f(x + k[0] * d)}, ${f(y + k[1] * d)})`), "yaw 0은 +x, 1.57(90도)은 +y, 3.14는 -x, -1.57은 -y 방향입니다."); });

G("tripa", 2, "m-tr-split", R => { const n = R.int(2, 5), t = n * R.int(8, 30) * 1000, f = x => x.toLocaleString("en-US") + "원";
  return Q(R, `여행 비용 ${f(t)}을 ${n}명이 똑같이 나눕니다. 코드가 계산해 보여 줄 한 사람 몫은?`, f(t / n), [f(t), f(t / n + 1000), f(t / n * 2), f(t / n - 1000)], `${f(t)} ÷ ${n} = ${f(t / n)}. 합계와 나누기는 LLM이 아니라 코드가 합니다.`); });
G("tripa", 3, "m-tr-code", R => { const M2 = [["로그인하지 않고 내 여행을 열었다", "401 또는 로그인 화면으로 보내기"], ["없는 여행 번호를 열었다", "404"], ["다른 회원의 여행을 고치려 했다", "403"], ["금액 칸에 숫자가 아닌 값을 보냈다", "400"], ["서버 코드에서 처리하지 못한 오류가 났다", "500"]], [k, a] = R.pick(M2);
  return Q(R, `'${k}' 때 알맞은 답은?`, a, M2.map(x => x[1]), "401 누구인지 모름, 403 권한 없음, 404 없음, 400 잘못된 값, 500 서버 오류입니다."); });
G("tripa", 4, "m-trT-mig", R => { const a = R.pick(["trip", "review", "budget", "chat"]), m = R.int(0, 1);
  return m ? {q:`[직접 입력] Django에서 ${a} 앱의 마이그레이션만 DB에 적용하세요.`, ans:[`python manage.py migrate ${a}`], a:1, why:"앱 이름을 빼면 모두 적용합니다."} : {q:`[직접 입력] Django에서 ${a} 앱의 시험만 돌리세요.`, ans:[`python manage.py test ${a}`], a:1, why:"시험은 따로 만든 빈 DB에서 돌고 끝나면 지워집니다."}; });

/* 12/29에 더한, 풀 때마다 바뀌는 문제 */
G("robot", 2, "n-rb-cause", R => { const S = [["MOTOR", "가라고 했는데 모터 명령이 나오지 않음"], ["WHEEL", "세웠는데 바퀴가 섰는지 확인되지 않음"], ["GUARD", "비상 브레이크(stop_guard)가 켜져 있지 않음"], ["CMD", "움직이던 중 바퀴 명령이 끊김"], ["E8", "관제 신호가 끊김"]], [k, a] = R.pick(S);
  return Q(R, `로봇의 정지 원인에 ${k}가 떴습니다. 뜻은?`, a, S.map(x => x[1]), S.map(x => x.join(": ")).join(", ") + "."); });
G("robot", 3, "n-rb-grip2", R => { const v = R.pick([350, 420, 460, 495, 508, 515, 640, 652]), w = ["막혔다. 힘을 빼고 멈춘다", "블록을 문 자리다. 사진으로도 확인한다", "빈손이다. 다시 찾는다"], a = w[v < 478 ? 0 : v <= 525 ? 1 : 2];
  return Q(R, `2호기 집게를 닫으니 ${v}에서 멈췄습니다. 알맞은 판단은?`, a, w.concat("값과 관계없이 성공이다"), "12/29에 잰 값으로 정한 기준입니다. 숫자가 클수록 더 닫힌 것입니다.", {code:"478보다 작음   막힘\n488 ~ 525     블록\n632보다 큼     빈손"}); });
G("robot", 3, "n-rb-batt2", R => { const v = R.pick([6.8, 6.9, 7.1, 7.2, 7.4, 7.5]), t = R.int(0, 1), ok = v >= (t ? 7 : 7.3), job = t ? "이미 든 블록을 놓으려고" : "새 블록을 집으려고";
  return {q:`1호기의 배터리가 ${v.toFixed(1)} V이고, ${job} 합니다. 1호기의 기준(새 집기 7.3 V부터, 놓기 7.0 V까지)으로는?`, c:[ok ? "해도 된다" : "막힌다", ok ? "막힌다" : "해도 된다", "두 기준의 평균인 7.15 V로 다시 견준다", "관제가 켜져 있을 때만 전압을 본다"], a:0, why:`${t ? "놓기는 7.0 V" : "새 집기는 7.3 V"}가 기준이라 ${v.toFixed(1)} V는 ${ok ? "됩니다" : "모자랍니다"}.`}; });
G("robot", 3, "n-rb-rate", R => { const [d, f] = R.pick([[8, 2], [9, 1], [12, 4], [15, 5], [18, 2], [6, 4], [14, 6]]), c = R.int(2, 6), a = Math.round(d / (d + f) * 100);
  return Q(R, `끝난 작업이 성공 ${d}번, 실패 ${f}번, 사람이 버린 것 ${c}번입니다. 관제의 성공률은?`, a + "%", [Math.round(d / (d + f + c) * 100) + "%", Math.round((d + c) / (d + f + c) * 100) + "%", 100 - a + "%", "100%", "45%"], `버린 것은 빼고 셉니다. ${d} ÷ (${d} + ${f}) = ${a}%입니다.`); });
G("robot", 4, "n-rb-zero", R => { const n = R.pick([30, 50, 60, 100, 150, 200, 300]), f = x => +(x * 100).toFixed(1) + "%", a = f(3 / n);
  return Q(R, `${n}번 시험해 실패가 0번이었습니다. "3 ÷ 횟수" 어림법으로 볼 때 진짜 실패율은 얼마보다 낮다고 할 수 있나요? (95% 기준)`, a, ["0%", f(1 / n), f(6 / n), f(10 / n)], `3 ÷ ${n} = ${a}입니다. 0번이라고 해서 실패율이 0%라는 뜻은 아닙니다. 시험을 늘릴수록 더 낮다고 말할 수 있습니다.`); });
G("robot", 4, "n-rb-from", R => { const s = ["move('red cube')", "pick('red cube')", "inspect('red cube')", "move('red box')", "place('red box')"], k = R.int(2, 4);
  return {q:`큐브를 든 채 아래 작업의 ${k}번 단계 ${s[k]} 앞에서 멈췄고, 로봇은 옮겨지지 않았습니다. 이어서 하려면 from_step은?`, code:s.map((x, i) => i + "  " + x).join("\n"), c:[k, k + 1, k - 1, 0].map((x, i, l) => String(l.indexOf(x) === i ? x : 5)), a:0, why:`옮겨지지 않았으면 멈춘 단계부터 합니다. 번호는 0부터라 ${k}입니다. 이미 들고 있으니 집기(1번)는 다시 하지 않습니다.`}; });
G("ai", 2, "n-ai-median", R => { const v = R.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 4).concat(R.int(30, 60)), s = v.slice().sort((a, b) => a - b), avg = v.reduce((a, b) => a + b, 0) / 5;
  return Q(R, `화면이 늦은 시간을 다섯 번 재니 ${R.shuffle(v).map(x => (x / 10).toFixed(1)).join(", ")}초였습니다. 가운데 값은?`, (s[2] / 10).toFixed(1) + "초", [(s[1] / 10).toFixed(1) + "초", (s[3] / 10).toFixed(1) + "초", (s[4] / 10).toFixed(1) + "초", (avg / 10).toFixed(2) + "초"], `크기순으로 놓으면 ${s.map(x => (x / 10).toFixed(1)).join(", ")}이고 셋째가 가운데입니다.`); });

Object.entries(M).forEach(([k, a]) => { (window.QUIZ_MORE = window.QUIZ_MORE || {})[k] = (window.QUIZ_MORE[k] || []).concat(a); });
})();
