package com.vsa.literacy;
import java.util.Random;
import java.util.HashSet;
public final class LiteracyEngineTest {
    private static void check(boolean value){if(!value)throw new AssertionError();}
    public static void main(String[] args){
        Random random=new Random(42);
        for(int i=0;i<1000;i++){
            for(LiteracyEngine.Skill skill:LiteracyEngine.Skill.values()){
                LiteracyEngine.Challenge c=LiteracyEngine.generate(skill,random);
                if(skill==LiteracyEngine.Skill.INITIAL){
                    check(c.options.size()==4);
                    check(new HashSet<>(c.options).size()==4);
                    check(c.options.contains(c.answer));
                }
                check(c.submit("")==LiteracyEngine.Result.INCORRECT);
                check(!c.completed());
                check(c.submit(" "+c.answer.toLowerCase(java.util.Locale.ROOT)+" ")==LiteracyEngine.Result.CORRECT);
                check(c.attempts()==2);
                check(c.submit(c.answer)==LiteracyEngine.Result.ALREADY_COMPLETED);
                check(c.attempts()==2);
            }
        }
        check(LiteracyEngine.normalize("lea\u0303o").equals("LEÃO"));
        System.out.println("LiteracyEngine tests passed");
    }
}
