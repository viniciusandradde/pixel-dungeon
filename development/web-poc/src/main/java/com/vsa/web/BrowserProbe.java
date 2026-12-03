package com.vsa.web;
import com.vsa.literacy.LiteracyEngine;
import java.util.Random;
import org.teavm.jso.JSBody;
public final class BrowserProbe {
 @JSBody(params={"text"}, script="return text.normalize('NFC');")
 private static native String composeNfc(String text);
 public static void main(String[] args) {
  LiteracyEngine.Challenge c=LiteracyEngine.generate(LiteracyEngine.Skill.INITIAL,new Random(42), BrowserProbe::composeNfc);
  if(c.options.size()!=4 || c.submit("")!=LiteracyEngine.Result.INCORRECT || c.submit(c.answer)!=LiteracyEngine.Result.CORRECT || c.submit(c.answer)!=LiteracyEngine.Result.ALREADY_COMPLETED) throw new AssertionError("Challenge failed");
  if(!LiteracyEngine.normalize("lea\u0303o", BrowserProbe::composeNfc).equals("LEÃO")) throw new AssertionError("Unicode failed");
  System.out.println("WEB_PROBE_OK");
 }
}