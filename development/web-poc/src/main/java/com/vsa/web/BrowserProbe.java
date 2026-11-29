package com.vsa.web;
import com.vsa.literacy.LiteracyEngine;
import java.util.Random;
public final class BrowserProbe {
 public static void main(String[] args) {
  LiteracyEngine.Challenge c=LiteracyEngine.generate(LiteracyEngine.Skill.INITIAL,new Random(42));
  if(c.options.size()!=4 || c.submit("")!=LiteracyEngine.Result.INCORRECT || c.submit(c.answer)!=LiteracyEngine.Result.CORRECT || c.submit(c.answer)!=LiteracyEngine.Result.ALREADY_COMPLETED) throw new AssertionError("Challenge failed");
  if(!LiteracyEngine.normalize("lea\u0303o").equals("LEÃO")) throw new AssertionError("Unicode failed");
  System.out.println("WEB_PROBE_OK");
 }
}