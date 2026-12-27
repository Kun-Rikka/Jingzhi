// 由 node scripts/sync-review.cjs 生成，请改 review-cases.json。
globalThis.JZ.reviewCases = [
  {
    "id": "review-01",
    "family": "peak-prefix",
    "topic": "extreme",
    "title": "只比较每笔交易完成后的余额，找出峰值",
    "code": "int balance=0, peak=0; for(int i=0;i<n;i++){ balance+=change[i]; if(balance>peak) peak=balance; }",
    "input": "n=3, change={-6,2,-3}",
    "actual": "0",
    "expected": "-4",
    "source": "自编",
    "set": "test"
  },
  {
    "id": "review-02",
    "family": "closest-pair",
    "topic": "extreme",
    "title": "升序刻度中相邻两点的最小间距",
    "code": "int gap=1; for(int i=1;i<n;i++){ int d=x[i]-x[i-1]; if(d<gap) gap=d; }",
    "input": "n=3, x={2,8,11}",
    "actual": "1",
    "expected": "3",
    "source": "自编",
    "set": "test"
  },
  {
    "id": "review-03",
    "family": "bottleneck",
    "topic": "extreme",
    "title": "一条管线上串联的三段管道，求最窄处的通量上限",
    "code": "int limit=100; for(int k=0;k<3;k++) limit=cap[k]<limit ? cap[k] : limit;",
    "input": "cap={165,140,200}",
    "actual": "100",
    "expected": "140",
    "source": "自编",
    "set": "test"
  },
  {
    "id": "review-04",
    "family": "reverse-digits",
    "topic": "bounds",
    "title": "倒序输出存好的十进制数字",
    "code": "for(int p=n-1;p>0;--p) printf(\"%d\",digits[p]);",
    "input": "n=3, digits={4,0,7}",
    "actual": "70",
    "expected": "704",
    "source": "自编",
    "set": "test"
  },
  {
    "id": "review-05",
    "family": "divisor-count",
    "topic": "bounds",
    "title": "统计正整数的全部正因子个数",
    "code": "int count=0; for(int d=1;d<num;++d) if(num%d==0) ++count;",
    "input": "num=6",
    "actual": "3",
    "expected": "4",
    "source": "自编",
    "set": "test"
  },
  {
    "id": "review-06",
    "family": "nonoverlap-pairs",
    "topic": "bounds",
    "title": "从头每两张卡配一对，统计同色对数",
    "code": "int pairs=0; for(int j=0;j+2<n;j+=2) if(color[j]==color[j+1]) pairs++;",
    "input": "n=4, color={1,2,3,3}",
    "actual": "0",
    "expected": "1",
    "source": "自编",
    "set": "test"
  },
  {
    "id": "review-07",
    "family": "temperature-conversion",
    "topic": "division",
    "title": "摄氏温度换成华氏温度",
    "code": "double c=20.0; double f=9/5*c+32;",
    "input": "c=20.0",
    "actual": "52",
    "expected": "68",
    "source": "自编",
    "set": "test"
  },
  {
    "id": "review-08",
    "family": "trapezoid-area",
    "topic": "division",
    "title": "按两底之和乘高再折半，求梯形面积",
    "code": "int a=3,b=4,h=5; double area=(a+b)*h/2;",
    "input": "a=3, b=4, h=5",
    "actual": "17",
    "expected": "17.5",
    "source": "自编",
    "set": "test"
  },
  {
    "id": "review-09",
    "family": "signed-offset",
    "topic": "division",
    "title": "把带符号的毫秒偏移换算成秒，保留小数",
    "code": "int ms=-1250; double seconds=(double)(ms/1000);",
    "input": "ms=-1250",
    "actual": "-1",
    "expected": "-1.25",
    "source": "自编",
    "set": "test"
  }
];
