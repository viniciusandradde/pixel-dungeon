package com.vsa.literacy;

import java.text.Normalizer;
import java.util.Locale;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.Random;

/** Standalone educational domain; no dependency on the game scheduler. */
public final class LiteracyEngine {
    public enum Skill { INITIAL, WORD }
    public enum Result { INCORRECT, CORRECT, ALREADY_COMPLETED }
    private static final String[] WORDS = {"GATO","BOLA","CASA","LUA","PATO","SAPO","FOGO","MAPA","LEÃO","PEIXE"};
    private static final String[] CLUES = {"Animal que mia","Objeto que rola","Lugar onde moramos","Brilha à noite","Ave que nada","Animal que salta","Ilumina a tocha","Mostra o caminho","Animal com juba","Animal que nada na água"};
    public static final class Challenge {
        public final Skill skill;
        public final String word, clue, answer;
        public final List<String> options;
        private int attempts;
        private boolean completed;
        private Challenge(Skill skill, String word, String clue, List<String> options) {
            this.skill=skill; this.word=word; this.clue=clue;
            this.answer=skill==Skill.INITIAL?word.substring(0,1):word;
            this.options=Collections.unmodifiableList(options);
        }
        public int attempts(){return attempts;}
        public boolean completed(){return completed;}
        public Result submit(String input) {
            if(completed)return Result.ALREADY_COMPLETED;
            attempts++;
            if(!answer.equals(normalize(input)))return Result.INCORRECT;
            completed=true; return Result.CORRECT;
        }
    }
    public static Challenge generate(Skill skill, Random random) {
        if(skill==null || random==null)throw new IllegalArgumentException("skill/random");
        int index=random.nextInt(WORDS.length);
        String word=WORDS[index], initial=word.substring(0,1);
        java.util.ArrayList<String> options=new java.util.ArrayList<>();
        if(skill==Skill.INITIAL){
            options.add(initial);
            java.util.ArrayList<String> pool=new java.util.ArrayList<>(Arrays.asList("A","B","C","F","G","L","M","P","S"));
            pool.remove(initial); Collections.shuffle(pool,random);
            options.addAll(pool.subList(0,3)); Collections.shuffle(options,random);
        }
        return new Challenge(skill,word,CLUES[index],options);
    }
    public static String normalize(String input){
        return input==null?"":Normalizer.normalize(input.trim(),Normalizer.Form.NFC).toUpperCase(new Locale("pt","BR"));
    }
}
