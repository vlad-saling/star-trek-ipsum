'use strict';

var path = require('path');

module.exports = function(grunt) {

  grunt.initConfig({

    sass: {
      options: {
        implementation: require('sass'),
        sourceMap: false
      },
      dev: {
        options: {
          style: 'expanded',
        },
        files: {
          'src/css/style.css': 'src/css/style.scss',
        }
      },
      prod: {
        options: {
          style: 'compressed',
        },
        files: {
          'docs/css/style.css': 'src/css/style.scss',
        }
      }
    },

    watch: {
      default: {
        files: ['src/**/*'],
        tasks: ['production'],
        options: {
          spawn: false,
        }
      }
    },

    //minifying app script for later concating
    uglify: {
      options: {
        //banner: BANNER
      },
      build: {
        files: {
          'src/js/the-script.min.js': ['src/js/the-script.js']
        }
      }
    },

    //merging everything together
    concat: {
      libs: {
        src: ['src/js/the-script.min.js'],
        dest: 'docs/js/app.js'
      }
    },

    processhtml: {
      prod: {
        files: {
          'docs/index.html': ['src/index.html.tmpl']
        }
      }
  },

    copy: {
      stuff: {
        expand: true,
        cwd: 'src',
        src: ['robots.txt', 'img/**/*'],
        dest: 'docs/',
      }
    },

    htmlmin: {                                    
      dist: {                                     
        options: {                               
          removeComments: true,
          collapseWhitespace: true
        },
        files: {                                   
          'docs/index.html': 'docs/index.html'   

        }
      }
    },

    embed: {
      default: {
        options: {
          threshold: '30KB'
        },
        files: {
          'docs/index.html': 'docs/index.html'
        }
      }
    }
    
  });

  grunt.loadNpmTasks('grunt-sass');
  grunt.loadNpmTasks('grunt-contrib-concat');
  grunt.loadNpmTasks('grunt-contrib-watch');
  grunt.loadNpmTasks('grunt-contrib-copy');
  grunt.loadNpmTasks('grunt-contrib-uglify');
  grunt.loadNpmTasks('grunt-contrib-htmlmin');
  grunt.loadNpmTasks('grunt-processhtml');

  //for my bad memory
  grunt.registerTask('production', ['sass:prod', 'uglify', 'concat','copy','processhtml','htmlmin', 'embed']);
  grunt.registerTask('indexTemplates', ['watch:processhtml']);

  // Inlines local stylesheet and script references into the built html.
  // Replaces grunt-embed, whose CoffeeScript task and years-old dependency
  // tree (resource-embedder, lodash 2.x) no longer install/run cleanly.
  grunt.registerMultiTask('embed', 'Inlines local CSS and JS into HTML', function() {
    var options = this.options({ threshold: 30 * 1024 });

    this.files.forEach(function(file) {
      var dest = file.dest;
      var html = grunt.file.read(dest);

      var inline = function(url, fallback, wrap) {
        if (/^(?:[a-z]+:)?\/\//i.test(url)) {
          return fallback;
        }
        var src = path.join(path.dirname(dest), url);
        if (!grunt.file.exists(src)) {
          grunt.log.warn('Embed source "' + src + '" not found.');
          return fallback;
        }
        var content = grunt.file.read(src);
        if (Buffer.byteLength(content) > options.threshold) {
          return fallback;
        }
        return wrap(content.replace(/\s+$/, ''));
      };

      html = html.replace(/<link\b[^>]*\bhref=["']([^"']+)["'][^>]*>/gi, function(tag, href) {
        if (!/\brel=["']stylesheet["']/i.test(tag)) {
          return tag;
        }
        return inline(href, tag, function(content) {
          return '<style>' + content + '</style>';
        });
      });

      html = html.replace(/<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*>\s*<\/script>/gi, function(tag, src) {
        return inline(src, tag, function(content) {
          return '<script>' + content + '</script>';
        });
      });

      grunt.file.write(dest, html);
      grunt.log.ok('File "' + dest + '" created.');
    });
  });

};
