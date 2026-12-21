/**
 * @file
 * Theme JS.
 */
( function ( Drupal, once ) {
  'use strict';

  /**
   * Fading edges on scrollable rows ([data-scroll-fade], see scroll-fade mixin).
   */
  Drupal.behaviors.demoScrollFade = {
    attach: function ( context ) {
      // same as TEDI xxl, rows wrap from here (scroll-fade mixin)
      var wide = window.matchMedia( '(min-width: 87.5rem)' );
      once( 'demo-scroll-fade', '[data-scroll-fade]', context ).forEach( function ( row ) {
        function update() {
          var scrolls = ! wide.matches;
          row.toggleAttribute( 'data-fade-start', scrolls && row.scrollLeft > 1 );
          row.toggleAttribute( 'data-fade-end', scrolls && row.scrollLeft + row.clientWidth < row.scrollWidth - 1 );
        }
        row.addEventListener( 'scroll', update, { passive: true } );
        wide.addEventListener( 'change', update );
        new ResizeObserver( update ).observe( row );
        update();
      } );
    }
  };

  /**
   * Adds a class to <html> when JS is on.
   */
  Drupal.behaviors.demoTheme = {
    attach: function () {
      document.documentElement.classList.add( 'js' );
    }
  };

  /**
   * Header: mobile menu, sticky header, dropdowns.
   */
  Drupal.behaviors.demoNavigation = {
    attach: function ( context ) {
      once( 'demo-navigation', '.site-header', context ).forEach( function ( header ) {
        var mobile = window.matchMedia( '(max-width: 61.98rem)' );
        var menu = header.querySelector( '.nav-toggle' );
        var nav = header.querySelector( '#primary-navigation' );
        if ( ! menu || ! nav ) {
          return;
        }

        var search = header.querySelector( '.search' );
        var languagePicker = header.querySelector( '.language-picker' );
        var accountPicker = header.querySelector( '.account-picker' );
        var scrim = header.querySelector( '.nav-scrim' );
        var headerMain = header.querySelector( '.header-main' ) || header;
        var actions = header.querySelector( '.header-actions' );
        var hero = document.querySelector( 'main .hero' );
        var groups = Array.prototype.slice.call( nav.querySelectorAll( '.nav-group' ) );
        var disclosures = groups.slice();
        var dimensions = document.documentElement.style;
        var consultation = actions ? actions.querySelector( '.button--primary' ) : null;
        var selfService = actions ? actions.querySelector( '.button--secondary' ) : null;

        if ( search ) {
          disclosures.push( search );
        }
        if ( languagePicker ) {
          disclosures.push( languagePicker );
        }
        if ( accountPicker ) {
          disclosures.push( accountPicker );
        }

        var drawerBackground = Array.prototype.slice.call(
          document.querySelectorAll( 'main, .footer, .skip-link, .header-actions' )
        ).filter( function ( element ) { return ! element.inert; } );

        function setNavigation( open ) {
          var drawerOpen = mobile.matches && open;
          if ( drawerOpen ) {
            // The page can't scroll while the menu is open, so one measurement is enough.
            // Works with any admin toolbar above the header.
            header.style.setProperty( '--drawer-top', headerMain.getBoundingClientRect().bottom + 'px' );
          }
          menu.setAttribute( 'aria-expanded', String( drawerOpen ) );
          nav.hidden = mobile.matches && ! drawerOpen;
          drawerBackground.forEach( function ( element ) { element.inert = drawerOpen; } );
          if ( ! open ) {
            groups.forEach( function ( group ) { group.open = false; } );
            if ( search ) {
              search.open = false;
            }
          }
        }

        function orderHeaderActions() {
          if ( ! actions || ! consultation || ! selfService ) {
            return;
          }
          var first = mobile.matches ? consultation : selfService;
          if ( actions.firstElementChild === first ) {
            return;
          }
          var focused = actions.contains( document.activeElement ) ? document.activeElement : null;
          actions.prepend( first );
          if ( focused ) {
            focused.focus( { preventScroll: true } );
          }
        }

        menu.hidden = false;
        orderHeaderActions();
        setNavigation( false );

        function syncHeader() {
          var pastHero = mobile.matches && hero &&
            hero.getBoundingClientRect().bottom <= header.getBoundingClientRect().bottom;
          if ( ! pastHero && mobile.matches && actions && hero && actions.contains( document.activeElement ) ) {
            menu.focus( { preventScroll: true } );
          }
          header.classList.toggle( 'past-hero', Boolean( pastHero ) );
          var visibleHeight = header.offsetHeight + ( pastHero && actions ? actions.offsetHeight : 0 );
          dimensions.setProperty( '--sticky-header-height', visibleHeight + 'px' );
        }

        var headerResize = new ResizeObserver( syncHeader );
        headerResize.observe( header );
        if ( actions ) {
          headerResize.observe( actions );
        }
        if ( hero ) {
          headerResize.observe( hero );
          window.addEventListener( 'scroll', syncHeader, { passive: true } );
        }
        syncHeader();

        menu.addEventListener( 'click', function () {
          setNavigation( menu.getAttribute( 'aria-expanded' ) === 'false' );
        } );

        if ( scrim ) {
          scrim.addEventListener( 'click', function () {
            setNavigation( false );
            menu.focus();
          } );
        }

        mobile.addEventListener( 'change', function () {
          var focus = document.activeElement;
          setNavigation( false );
          orderHeaderActions();
          if ( languagePicker ) {
            languagePicker.open = false;
          }
          if ( accountPicker ) {
            accountPicker.open = false;
          }
          if ( mobile.matches && nav.contains( focus ) ) {
            menu.focus();
          }
          if ( mobile.matches && focus.closest( '.header-languages' ) && languagePicker ) {
            languagePicker.querySelector( 'summary' ).focus();
          }
          if ( ! mobile.matches && focus === menu && groups[ 0 ] ) {
            groups[ 0 ].querySelector( 'summary' ).focus();
          }
          if ( ! mobile.matches && languagePicker && languagePicker.contains( focus ) ) {
            var firstLanguage = header.querySelector( '.header-languages a' );
            if ( firstLanguage ) {
              firstLanguage.focus();
            }
          }
          syncHeader();
        } );

        disclosures.forEach( function ( disclosure ) {
          disclosure.addEventListener( 'toggle', function () {
            if ( ! disclosure.open ) {
              return;
            }
            disclosures.forEach( function ( other ) {
              if ( other !== disclosure ) {
                other.open = false;
              }
            } );
          } );
          disclosure.addEventListener( 'focusout', function ( event ) {
            if ( event.relatedTarget && ! disclosure.contains( event.relatedTarget ) ) {
              disclosure.open = false;
            }
          } );
        } );

        function closeOutside( element ) {
          disclosures.forEach( function ( disclosure ) {
            if ( ! disclosure.contains( element ) ) {
              disclosure.open = false;
            }
          } );
          if ( mobile.matches && ! header.contains( element ) ) {
            setNavigation( false );
          }
        }

        document.addEventListener( 'click', function ( event ) { closeOutside( event.target ); } );
        header.addEventListener( 'focusout', function ( event ) {
          if ( event.relatedTarget && ! header.contains( event.relatedTarget ) ) {
            closeOutside( event.relatedTarget );
          }
        } );

        header.addEventListener( 'keydown', function ( event ) {
          var drawerOpen = mobile.matches && ! nav.hidden;
          if ( event.key === 'Tab' && drawerOpen ) {
            var stops = Array.prototype.slice.call( header.querySelectorAll( 'a[href], button, summary' ) )
              .filter( function ( element ) {
                return element.getClientRects().length && ! element.closest( '[inert]' );
              } );
            var first = stops[ 0 ];
            var last = stops[ stops.length - 1 ];
            if ( event.shiftKey && event.target === first ) {
              last.focus();
              event.preventDefault();
            }
            else if ( ! event.shiftKey && event.target === last ) {
              first.focus();
              event.preventDefault();
            }
            return;
          }
          if ( event.key !== 'Escape' ) {
            return;
          }
          var disclosure = disclosures.filter( function ( item ) {
            return item.open && item.contains( event.target );
          } )[ 0 ];
          if ( disclosure ) {
            disclosure.open = false;
            disclosure.querySelector( 'summary' ).focus();
            event.preventDefault();
          }
          else if ( drawerOpen ) {
            setNavigation( false );
            menu.focus();
            event.preventDefault();
          }
        } );

        header.addEventListener( 'click', function ( event ) {
          if ( event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ) {
            return;
          }
          var link = event.target.closest( 'a[href^="#"]' );
          if ( ! link ) {
            return;
          }
          closeOutside( document.querySelector( 'main' ) );
          var destination = document.getElementById( link.hash.slice( 1 ) );
          if ( destination && destination !== document.body ) {
            if ( ! destination.matches( 'a[href], button, input, select, summary, [tabindex]' ) ) {
              destination.tabIndex = -1;
            }
            destination.focus( { preventScroll: true } );
          }
        } );

        if ( search ) {
          search.hidden = false;
        }
      } );
    }
  };

  /**
   * Search is fake for now, there's no index behind it.
   */
  Drupal.behaviors.demoSearch = {
    attach: function ( context ) {
      once( 'demo-search', '.search-panel', context ).forEach( function ( form ) {
        form.addEventListener( 'submit', function ( event ) {
          event.preventDefault();
          var status = form.querySelector( '[role="status"]' );
          if ( status ) {
            status.textContent = form.dataset.empty;
          }
        } );
      } );
    }
  };

  /**
   * Newsletter form: demo only, nothing gets saved.
   */
  Drupal.behaviors.demoNewsletter = {
    attach: function ( context ) {
      once( 'demo-newsletter', '#newsletter-form', context ).forEach( function ( form ) {
        form.addEventListener( 'submit', function ( event ) {
          event.preventDefault();
          var status = form.querySelector( '[role="status"]' );
          if ( status ) {
            status.textContent = Drupal.t( 'Demo only, the subscription is not saved.' );
          }
        } );
      } );
    }
  };
  /**
   * Category filter on /services (?goal=<slug>).
   *
   * Filter buttons are hidden until JS runs, without JS you just see everything.
   */
  Drupal.behaviors.demoServicesFilter = {
    attach: function ( context ) {
      once( 'demo-services-filter', '.listing-filters', context ).forEach( function ( filters ) {
        var buttons = Array.prototype.slice.call( filters.querySelectorAll( 'button[data-goal]' ) );
        var cards = Array.prototype.slice.call( document.querySelectorAll( '.icon-card--listing' ) );
        var count = document.querySelector( '#result-count' );
        var goals = new Set( buttons.map( function ( button ) { return button.dataset.goal; } ) );

        function showServices( goal ) {
          var current = buttons.filter( function ( button ) {
            return button.dataset.goal === goal;
          } )[ 0 ];
          buttons.forEach( function ( button ) {
            button.setAttribute( 'aria-pressed', String( button === current ) );
          } );
          var visible = 0;
          cards.forEach( function ( card ) {
            // hide the whole <li>, not just the card, or the grid keeps an empty cell
            var item = card.closest( 'li' ) || card;
            item.hidden = goal !== 'all' && card.dataset.category !== goal;
            if ( ! item.hidden ) {
              visible += 1;
            }
          } );
          if ( count ) {
            count.textContent = visible + ' ' + Drupal.t( visible === 1 ? 'service' : 'services' );
          }
        }

        function updateFromUrl() {
          var url = new URL( location.href );
          var requested = url.searchParams.get( 'goal' );
          var goal = goals.has( requested ) ? requested : 'all';
          var target = cards.filter( function ( card ) { return '#' + card.id === url.hash; } )[ 0 ];
          if ( target && goal !== 'all' && target.dataset.category !== goal ) {
            goal = target.dataset.category;
            url.searchParams.set( 'goal', goal );
            history.replaceState( null, '', url );
          }
          showServices( goal );
          if ( target ) {
            target.focus( { preventScroll: true } );
            target.scrollIntoView( { block: 'start' } );
          }
        }

        filters.addEventListener( 'click', function ( event ) {
          var button = event.target.closest( 'button[data-goal]' );
          if ( ! button || button.getAttribute( 'aria-pressed' ) === 'true' ) {
            return;
          }
          var goal = button.dataset.goal;
          var url = new URL( location.href );
          url.searchParams.set( 'goal', goal );
          url.hash = '';
          history.pushState( null, '', url );
          showServices( goal );
        } );

        filters.hidden = false;
        updateFromUrl();
        window.addEventListener( 'popstate', updateFromUrl );
        window.addEventListener( 'hashchange', updateFromUrl );
      } );
    }
  };
} )( Drupal, once );
