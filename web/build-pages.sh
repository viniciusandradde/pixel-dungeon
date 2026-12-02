#!/usr/bin/env bash
# Rebuild the browser game from the Java sources using JDK 21 and Maven 3.9+.
set -euo pipefail
cd "$(dirname "$0")/.."
build=web/build
mkdir -p "$build/classes"
mvn -B -f web/pom.xml org.apache.maven.plugins:maven-dependency-plugin:3.8.1:build-classpath -Dmdep.outputFile=build/classpath.txt
mvn -B -f web/pom.xml org.apache.maven.plugins:maven-dependency-plugin:3.8.1:copy -Dartifact=org.eclipse.jdt:ecj:3.41.0 -DoutputDirectory=build
find core/src/main/java SPD-classes/src/main/java services/src/main/java web/src/main/java -name '*.java' | sort > "$build/sources"
dependencies=$(cat "$build/classpath.txt")
java -Xmx1500m -jar "$build/ecj-3.41.0.jar" -nowarn -11 -encoding UTF-8 -cp "$dependencies" -d "$build/classes" @"$build/sources"
java -Xmx3200m -cp "$build/classes:$dependencies" com.shatteredpixel.shatteredpixeldungeon.web.BuildWeb build
output="$build/pages/classico"
mkdir -p "$output"
cp -R "$build/dist/webapp/assets" "$build/dist/webapp/scripts" "$build/dist/webapp/app.js" web/expedicao.js LICENSE.txt "$output/"
cp web/jogo.html "$output/index.html"
cp web/desafios.js web/dungeon.css "$build/pages/"
